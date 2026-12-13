# LinkedIn Connections Analyzer

Sorts your LinkedIn connections into industries (doctors, nurses, universities,
tech, finance, etc.) and counts how many work at each company, so you can see
who your audience is and make content for them.

## Step 1 - Download your connections from LinkedIn (about 10 minutes)

1. On LinkedIn, click **Me** (your photo, top right) -> **Settings & Privacy**.
2. Click **Data privacy** -> **Get a copy of your data**.
3. Pick **"Want something in particular?"** and check only **Connections**.
4. Click **Request archive**. LinkedIn emails you a download link (usually within 10 minutes).
5. Download and unzip it. Inside is a file called **Connections.csv**.

## Step 2 - Run the analyzer

```bash
python3 analyze_connections.py /path/to/Connections.csv
```

It creates two files next to your CSV:

- **connections_report.html** - open in any browser: industry counts, top companies, top job titles.
- **connections_categorized.csv** - your full list with an "Industry" column added (opens in Excel).

## Good to know

- LinkedIn only gives the **current company and job title** for each person, and only if they filled it in.
- Sorting is done by keywords (for example "Physician" or "MD" -> Physicians & Doctors).
  It will not be perfect. Check the "Other / Not sure" group and add words to the
  `RULES` list at the top of the script if something is missed.
- Your data stays on your computer. The CSV files are listed in `.gitignore` so they are never uploaded.
