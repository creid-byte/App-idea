#!/usr/bin/env python3
"""
Sort your LinkedIn connections into industries and count them.

How to use:
  1. Download your connections from LinkedIn (see README.md in this folder).
  2. Run:  python3 analyze_connections.py Connections.csv
  3. Open the two files it makes:
       - connections_report.html   (a simple page with all the counts)
       - connections_categorized.csv (your list, with an "Industry" column added)

No extra installs needed. Your data never leaves your computer.
"""
import csv
import html
import io
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

# ---------------------------------------------------------------------------
# Industry rules. Checked from top to bottom; the first match wins.
# Each rule looks at the job title ("Position") and the employer ("Company").
# Add your own words to any list to make the sorting smarter.
# ---------------------------------------------------------------------------
RULES = [
    ("Physicians & Doctors", {
        "title": [r"\bm\.?d\.?\b", r"\bd\.o\.", r",\s*do\b", "physician", "doctor", "surgeon", "hospitalist",
                  "resident physician", "attending", "fellow,? .*medicine", "anesthesiologist",
                  "cardiologist", "oncologist", "radiologist", "pediatrician", "psychiatrist",
                  "dermatologist", "neurologist", "ophthalmologist", "urologist", "orthopaedic",
                  "orthopedic", "internist", "obstetrician", "gynecologist", "gastroenterologist",
                  "pathologist", "emergency medicine", "family medicine", "internal medicine",
                  "chief medical officer", r"\bcmo\b"],
        "company": [],
    }),
    ("Dentists", {
        "title": ["dentist", r"\bd\.?d\.?s\b", r"\bd\.?m\.?d\b", "orthodontist", "endodontist",
                  "periodontist", "oral surgeon"],
        "company": ["dental", "orthodontic"],
    }),
    ("Nurses & Physician Assistants", {
        "title": [r"\brn\b", "nurse", r"\bnp\b", r"\bcrna\b", r"\bpa-c\b", "physician assistant",
                  "nurse practitioner", r"\bbsn\b", r"\bmsn\b", r"\bdnp\b"],
        "company": [],
    }),
    ("Other Healthcare (pharmacy, therapy, etc.)", {
        "title": ["pharmacist", r"\bpharmd\b", "physical therapist", r"\bdpt\b", "occupational therapist",
                  "therapist", "veterinarian", r"\bdvm\b", "optometrist", "chiropractor", "clinical",
                  "patient", "medical", "healthcare", "health care", "respiratory", "sonographer",
                  "radiologic", "lab tech", "paramedic", "psychologist", "counselor", r"\blcsw\b"],
        "company": ["pharma", "biotech", "medical", "health", "clinic", "therapeutics", "biosciences",
                    "pfizer", "merck", "johnson & johnson", "abbvie", "medtronic", "stryker",
                    "cvs", "walgreens", "unitedhealth", "optum", "anthem", "elevance", "cigna",
                    "humana", "aetna", "kaiser"],
    }),
    ("Universities & Education", {
        "title": ["professor", "lecturer", "teacher", "dean", "provost", "faculty", "principal",
                  "superintendent", "school principal", "educator", "instructor", "researcher", "postdoc", "ph\\.?d student"],
        "company": ["university", "college", "school", "academy", r"\bisd\b", "school district",
                    "education", "institute of technology"],
    }),
    ("Finance, Banking & Insurance", {
        "title": ["financial", "financial advisor", "financial planner", "wealth", "cfp", "banker", "loan officer",
                  "mortgage", "underwriter", "actuary", "accountant", r"\bcpa\b", "controller",
                  "investment", "portfolio", "analyst, finance", "finance", "insurance agent", "trader",
                  "tax", "bookkeeper", "audit"],
        "company": ["bank", "capital", "financial", "wealth", "investments", "securities", "insurance",
                    "fidelity", "vanguard", "schwab", "morgan stanley", "goldman", "jpmorgan",
                    "chase", "wells fargo", "merrill", "edward jones", "ameriprise", "lpl",
                    "raymond james", "northwestern mutual", "new york life", "mass ?mutual",
                    "state farm", "allstate", "prudential", "deloitte", "pwc",
                    "kpmg", "ernst & young", r"\bey\b", "h&r block", "credit union"],
    }),
    ("Tech & Software", {
        "title": ["software", "engineer.*(software|data|cloud|devops|ml|ai)", "developer", "programmer",
                  "data scientist", "data engineer", r"\bit\b", "information technology", "cyber",
                  "devops", "product manager", "ux", "ui designer", "cto", "solutions architect",
                  "systems administrator", "network"],
        "company": ["ibm", "microsoft", "google", "alphabet", "amazon", r"\baws\b", "apple", "meta",
                    "facebook", "oracle", "salesforce", "cisco", "intel", "dell", r"\bhp\b",
                    "nvidia", "adobe", "accenture", "infosys", "tata consultancy", "cognizant",
                    "software", "technologies", "tech", "systems", "digital", "data", "cloud"],
    }),
    ("Law", {
        "title": ["attorney", "lawyer", "counsel", "paralegal", "judge", "legal", r"\bj\.?d\.?\b"],
        "company": ["law", "legal", r"\bllp\b"],
    }),
    ("Government, Military & Public Service", {
        "title": ["police officer", "military officer", "sergeant", "captain", "lieutenant", "veteran", "police", "firefighter",
                  "soldier", "marine", "airman", "sailor", "public servant", "city manager"],
        "company": ["army", "navy", "air force", "marine corps", "coast guard", "department of",
                    "county", "city of", "state of", "federal", "government", r"\bu\.?s\.? ", "police",
                    "fire department", "veterans affairs"],
    }),
    ("Engineering & Manufacturing", {
        "title": ["engineer", "manufacturing", "plant manager", "machinist", "technician",
                  "quality", "supply chain", "operations manager", "logistics"],
        "company": ["manufacturing", "engineering", "industries", "boeing", "lockheed", "raytheon",
                    "general electric", r"\bge\b", "3m", "caterpillar", "honeywell", "ford",
                    "general motors", "toyota", "tesla"],
    }),
    ("Real Estate & Construction", {
        "title": ["realtor", "real estate", "broker", "property manager", "construction",
                  "contractor", "architect", "builder"],
        "company": ["realty", "real estate", "properties", "homes", "construction", "builders",
                    "keller williams", "re/max", "coldwell banker", "compass"],
    }),
    ("Sales & Marketing", {
        "title": ["sales", "account executive", "account manager", "business development",
                  "marketing", "brand", "recruiter", "talent acquisition", "public relations",
                  "communications", "social media", "content"],
        "company": ["marketing", "advertising", "media", "agency", "staffing", "recruiting"],
    }),
    ("Business Owners & Executives", {
        "title": ["owner", "founder", "co-founder", "ceo", "president", "chief executive",
                  "managing partner", "principal", "entrepreneur", "self-employed", "proprietor"],
        "company": ["self-employed", "self employed"],
    }),
    ("Retired", {
        "title": ["retired", "retiree"],
        "company": ["retired"],
    }),
]

HOSPITAL_WORDS = ["hospital", "health system", "medical center", "healthcare system", "health care system",
                  "clinic", "mayo", "cleveland clinic", "kaiser permanente", "hca", "ascension",
                  "advocate aurora", "atrium health", "banner health", "baylor scott", "intermountain", "providence",
                  "sutter health", "mass general", "johns hopkins", "trinity health", "commonspirit",
                  "children's", "memorial", "regional medical", "health network", "va medical",
                  "medical group", "physicians group"]

MEDICAL_GROUPS = {"Physicians & Doctors", "Dentists", "Nurses & Physician Assistants",
                  "Other Healthcare (pharmacy, therapy, etc.)"}


def _any(patterns, text):
    return any(re.search(p, text) for p in patterns)


def categorize(position, company):
    t = (position or "").lower()
    c = (company or "").lower()
    # Titles are the strongest clue, so check every title rule first...
    for name, rule in RULES:
        if rule["title"] and _any(rule["title"], t):
            return name
    # ...then fall back to the company name.
    for name, rule in RULES:
        if rule["company"] and _any(rule["company"], c):
            return name
    if _any(HOSPITAL_WORDS, c):
        return "Other Healthcare (pharmacy, therapy, etc.)"
    if not t and not c:
        return "Unknown (no job listed)"
    return "Other / Not sure"


def works_at_hospital(company):
    return _any(HOSPITAL_WORDS, (company or "").lower())


def clean_company(company):
    """Make 'IBM', 'IBM Corp', 'IBM Corporation' count as the same company."""
    c = (company or "").strip()
    c = re.sub(r",?\s+(inc\.?|llc|l\.l\.c\.|corp\.?|corporation|co\.|company|ltd\.?|plc|lp)$",
               "", c, flags=re.I)
    return c.strip()


def read_linkedin_csv(path):
    """LinkedIn puts a few 'Notes' lines above the real header. Skip them."""
    raw = Path(path).read_text(encoding="utf-8-sig", errors="replace")
    lines = raw.splitlines()
    start = next((i for i, l in enumerate(lines) if l.lower().startswith("first name")), 0)
    return list(csv.DictReader(io.StringIO("\n".join(lines[start:]))))


def bar_rows(counter, total, limit=None):
    rows = []
    for name, n in counter.most_common(limit):
        pct = 100 * n / total if total else 0
        rows.append(
            f"<tr><td>{html.escape(name)}</td><td class=n>{n}</td><td class=n>{pct:.1f}%</td>"
            f"<td class=barcell><div class=bar style='width:{pct:.1f}%'></div></td></tr>")
    return "\n".join(rows)


def main():
    if len(sys.argv) < 2:
        print("Usage: python3 analyze_connections.py Connections.csv")
        sys.exit(1)
    src = Path(sys.argv[1])
    out_dir = src.parent
    people = read_linkedin_csv(src)
    total = len(people)

    industries = Counter()
    companies = Counter()
    titles = Counter()
    hospital_yes = 0
    medical_total = 0
    examples = defaultdict(list)

    for p in people:
        pos, comp = p.get("Position", ""), p.get("Company", "")
        cat = categorize(pos, comp)
        p["Industry"] = cat
        p["Works at hospital/health system"] = "Yes" if works_at_hospital(comp) else "No"
        industries[cat] += 1
        if clean_company(comp):
            companies[clean_company(comp)] += 1
        if pos.strip():
            titles[pos.strip()] += 1
        if cat in MEDICAL_GROUPS:
            medical_total += 1
            if works_at_hospital(comp):
                hospital_yes += 1
        if len(examples[cat]) < 5:
            examples[cat].append(f"{pos} @ {comp}".strip(" @"))

    # Save the list with the new columns
    fields = list(people[0].keys()) if people else []
    with open(out_dir / "connections_categorized.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(sorted(people, key=lambda r: (r["Industry"], r.get("Company", ""))))

    top_cat, top_n = industries.most_common(1)[0] if industries else ("-", 0)
    example_html = "".join(
        f"<h3>{html.escape(k)}</h3><ul>{''.join(f'<li>{html.escape(e)}</li>' for e in v)}</ul>"
        for k, v in sorted(examples.items()))

    page = f"""<!DOCTYPE html><html><head><meta charset=utf-8>
<title>My LinkedIn Connections by Industry</title>
<style>
body{{font-family:-apple-system,Segoe UI,Roboto,sans-serif;max-width:900px;margin:40px auto;padding:0 20px;color:#1a1a1a}}
h1{{margin-bottom:4px}} .sub{{color:#666;margin-top:0}}
.tiles{{display:flex;gap:16px;flex-wrap:wrap;margin:24px 0}}
.tile{{flex:1;min-width:180px;border:1px solid #ddd;border-radius:10px;padding:16px}}
.tile b{{font-size:28px;display:block}}
table{{width:100%;border-collapse:collapse;margin-bottom:32px}}
td,th{{padding:6px 8px;border-bottom:1px solid #eee;text-align:left}}
td.n{{text-align:right;white-space:nowrap;width:70px}} td.barcell{{width:35%}}
.bar{{height:12px;background:#2a6fdb;border-radius:3px}}
</style></head><body>
<h1>My LinkedIn Connections by Industry</h1>
<p class=sub>{total} connections analyzed</p>
<div class=tiles>
 <div class=tile><b>{total}</b>Total connections</div>
 <div class=tile><b>{medical_total}</b>In medicine / healthcare</div>
 <div class=tile><b>{hospital_yes}</b>Medical people who work at a hospital or health system</div>
 <div class=tile><b>{html.escape(top_cat)}</b>Biggest group ({top_n})</div>
</div>
<h2>Industries</h2><table><tr><th>Industry</th><th>#</th><th>%</th><th></th></tr>{bar_rows(industries, total)}</table>
<h2>Top 40 companies</h2><table><tr><th>Company</th><th>#</th><th>%</th><th></th></tr>{bar_rows(companies, total, 40)}</table>
<h2>Top 30 job titles</h2><table><tr><th>Job title</th><th>#</th><th>%</th><th></th></tr>{bar_rows(titles, total, 30)}</table>
<h2>Examples from each group (to check the sorting)</h2>{example_html}
</body></html>"""
    (out_dir / "connections_report.html").write_text(page, encoding="utf-8")

    print(f"\n{total} connections analyzed\n")
    print("INDUSTRIES")
    for k, v in industries.most_common():
        print(f"  {v:5}  {100*v/total:5.1f}%  {k}")
    print(f"\nMedical/healthcare people: {medical_total}  (at a hospital/health system: {hospital_yes}, not: {medical_total-hospital_yes})")
    print("\nTOP 15 COMPANIES")
    for k, v in companies.most_common(15):
        print(f"  {v:5}  {k}")
    print(f"\nSaved: {out_dir/'connections_report.html'}\n       {out_dir/'connections_categorized.csv'}")


if __name__ == "__main__":
    main()
