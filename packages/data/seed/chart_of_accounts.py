"""
Chart of accounts modeled after a publicly traded real estate technology company.
Account structure derived from Opendoor's SEC filings (10-K, 10-Q).

References:
- Revenue recognition: ASC 606 (home sales recognized at closing)
- Inventory: ASC 330 (homes valued at lower of cost or NRV)
- General structure follows GAAP classification standards
"""

CHART_OF_ACCOUNTS = [
    # Assets
    ("1000", "Cash and Cash Equivalents", "Asset", "Cash", None),
    ("1010", "Restricted Cash", "Asset", "Cash", "1000"),
    ("1100", "Accounts Receivable", "Asset", "AR", None),
    ("1110", "AR - Home Sales", "Asset", "AR", "1100"),
    ("1120", "AR - Other", "Asset", "AR", "1100"),
    ("1200", "Real Estate Inventory", "Asset", "Inventory", None),
    ("1210", "Homes - Acquisition Cost", "Asset", "Inventory", "1200"),
    ("1220", "Homes - Renovation Cost", "Asset", "Inventory", "1200"),
    ("1230", "Homes - Holding Cost", "Asset", "Inventory", "1200"),
    ("1240", "Inventory Valuation Allowance", "Asset", "Inventory", "1200"),
    ("1300", "Prepaid Expenses", "Asset", "Prepaid", None),
    ("1400", "Property and Equipment, Net", "Asset", "Fixed Assets", None),
    ("1500", "Intangible Assets", "Asset", "Intangibles", None),
    ("1600", "Goodwill", "Asset", "Goodwill", None),

    # Liabilities
    ("2000", "Accounts Payable", "Liability", "AP", None),
    ("2010", "AP - Trade", "Liability", "AP", "2000"),
    ("2020", "AP - Renovation Vendors", "Liability", "AP", "2000"),
    ("2100", "Accrued Expenses", "Liability", "Accrued", None),
    ("2110", "Accrued Compensation", "Liability", "Accrued", "2100"),
    ("2120", "Accrued Property Taxes", "Liability", "Accrued", "2100"),
    ("2130", "Accrued Closing Costs", "Liability", "Accrued", "2100"),
    ("2200", "Credit Facilities", "Liability", "Debt", None),
    ("2210", "Senior Revolving Credit", "Liability", "Debt", "2200"),
    ("2220", "Asset-Backed Facility", "Liability", "Debt", "2200"),
    ("2300", "Deferred Revenue", "Liability", "Deferred", None),

    # Equity
    ("3000", "Common Stock", "Equity", "Equity", None),
    ("3100", "Additional Paid-In Capital", "Equity", "Equity", None),
    ("3200", "Retained Earnings", "Equity", "Equity", None),
    ("3300", "Treasury Stock", "Equity", "Equity", None),

    # Revenue
    ("4000", "Revenue", "Revenue", "Revenue", None),
    ("4010", "Home Sales Revenue", "Revenue", "Revenue", "4000"),
    ("4020", "Service Revenue", "Revenue", "Revenue", "4000"),
    ("4030", "Marketplace Revenue", "Revenue", "Revenue", "4000"),

    # Cost of Revenue
    ("5000", "Cost of Revenue", "Expense", "COGS", None),
    ("5010", "Cost of Homes Sold", "Expense", "COGS", "5000"),
    ("5020", "Renovation and Repair Costs", "Expense", "COGS", "5000"),
    ("5030", "Closing and Transaction Costs", "Expense", "COGS", "5000"),
    ("5040", "Holding Costs", "Expense", "COGS", "5000"),
    ("5050", "Inventory Valuation Adjustments", "Expense", "COGS", "5000"),

    # Operating Expenses
    ("6000", "Operating Expenses", "Expense", "OpEx", None),
    ("6100", "Sales and Marketing", "Expense", "OpEx", "6000"),
    ("6110", "Marketing and Advertising", "Expense", "OpEx", "6100"),
    ("6120", "Sales Compensation", "Expense", "OpEx", "6100"),
    ("6200", "Technology and Development", "Expense", "OpEx", "6000"),
    ("6210", "Engineering Salaries", "Expense", "OpEx", "6200"),
    ("6220", "Cloud Infrastructure", "Expense", "OpEx", "6200"),
    ("6230", "Software Licenses", "Expense", "OpEx", "6200"),
    ("6300", "General and Administrative", "Expense", "OpEx", "6000"),
    ("6310", "Executive Compensation", "Expense", "OpEx", "6300"),
    ("6320", "Legal and Professional Fees", "Expense", "OpEx", "6300"),
    ("6330", "Insurance", "Expense", "OpEx", "6300"),
    ("6340", "Office and Facilities", "Expense", "OpEx", "6300"),
    ("6350", "Depreciation and Amortization", "Expense", "OpEx", "6300"),

    # Other
    ("7000", "Interest Expense", "Expense", "Other", None),
    ("7010", "Interest on Credit Facilities", "Expense", "Other", "7000"),
    ("7100", "Other Income (Expense)", "Expense", "Other", None),
    ("8000", "Income Tax Expense", "Expense", "Tax", None),
]
