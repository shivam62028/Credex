# Unit economics

All numbers in this document are assumptions for a fictional company. They are not Meterline financial data, supplier quotes, observed funnel rates, or evidence of customer demand. Dollar amounts are USD.

## Value of one customer

Assume a converted team signs a one-year committed-capacity contract for $3,000 a month. That is $36,000 ARR and $36,000 first-year contract value. Assume Meterline pays providers $2,400/month and spends another $150/month on gateway operations and support. Gross contribution is therefore `$3,000 - $2,400 - $150 = $450/month`, or $5,400 in year one. This is a 15% contribution margin. It is contribution before sales salaries and general overhead, not profit.

The calculator's extra 20% customer discount does not establish this margin. For the economics to work, Meterline needs an upstream capacity discount large enough to fund the customer discount, its service cost, and the $450 contribution. If it cannot buy capacity on those terms, the example margin fails. A real commercial contract must settle this before launch.

## Cost of acquisition by channel

There is no advertising budget, but founder time still costs something. Value that time at $40/hour. Assume the first month needs eight hours of technical posts and community replies ($320), four hours of individual walkthrough recruitment ($160), and six hours to prepare and support a Show HN launch ($240). These match the three repeatable activities in `GTM.md`; a newsletter feature is upside and is not priced as a dependable channel.

If community posts produce thirty reports, their acquisition cost is `$320 / 30 = $10.67/report`. Recruitment at twenty reports costs `$160 / 20 = $8/report`. A launch at fifty reports costs `$240 / 50 = $4.80/report`. Together that is $720 for one hundred completed reports, or $7.20/report. Direct recruitment is capped because it does not scale like an evergreen article.

Assume another $0.05 per report for intake, hosting, email, and storage at modest volume, plus $30/month fixed hosting. Those are planning allowances, not current vendor quotes. At one hundred reports, total first-month acquisition/tool cost is `$720 + $5 + $30 = $755`.

## Funnel needed to pay for this

Suppose 5% of completed reports become qualified call bookings and 20% of those calls become paying customers. One hundred reports produce five calls and one customer. Effective CAC is $755, and contribution payback is `$755 / $450 = 1.68 months`. At this sample size, observing zero or two customers would change the conclusion sharply.

For first-year contribution to cover acquisition, the required report-to-customer conversion is `$7.55 / $5,400 = 0.14%`. At a 20% call-to-customer close rate, report-to-qualified-call must exceed roughly 0.70%. This ignores churn, sales effort, and financing capacity commitments. A more useful early target is three-month payback: allowable CAC is `$450 × 3 = $1,350`, requiring about 0.56% report-to-customer conversion at the assumed report cost.

## A path to $1M ARR in eighteen months

At $36,000 ARR/customer, Meterline needs `ceil($1,000,000 / $36,000) = 28` active customers. At 1% report-to-customer conversion, that means 2,800 qualified completed reports before churn. If 15% of acquired customers are lost by month eighteen, acquire 33 customers: `33 × 0.85 ≈ 28`. That requires about 3,300 reports, or an average 183/month across eighteen months.

The hard assumptions are useful traffic, the ability to honor capacity discounts, and enough customer quality evidence to close the sale. None has been validated yet. I would stop expanding distribution if qualified conversations did not appear after the first hundred reports, and revisit the offer if users saved money but refused any commitment.
