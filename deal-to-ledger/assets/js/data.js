/* ==========================================================================
   Deal-to-Ledger — Content Data Layer
   Domain content for the lifecycle explorer, asset-class modules,
   data lineage map, exception centre and quiz bank.
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. Trade lifecycle steps
   Each step answers: what, why, systems, risks, controls, reporting.
   -------------------------------------------------------------------------- */
const LIFECYCLE_STEPS = [
  {
    id: "capture",
    name: "Trade Capture",
    short: "Capture",
    icon: "◉",
    tagline: "The moment a deal becomes data.",
    def: "Trade capture is the point where an executed deal is first recorded as a structured electronic record — economic terms, counterparties, legal entity, book, strategy and trader. Every downstream process (risk, settlement, accounting, reporting) consumes this record, so completeness and speed here determine the quality of everything that follows.",
    inputs: ["Execution venue fills or RFQ quotes", "Order and execution IDs from the OMS/EMS", "Counterparty and legal entity masters", "Instrument static data (ISIN, CUSIP, RIC, LEI)", "Book, desk and strategy assignments"],
    outputs: ["Structured trade record in the front-office system", "Unique trade ID allocated", "Events to risk, P&L and middle-office queues", "Audit trail of who entered what, when"],
    systems: ["OMS / EMS", "Trading blotter", "Trade capture API / middle-tier", "Reference data service"],
    risks: ["Fat-finger keying errors (wrong price, quantity, side)", "Late capture leaving positions blind", "Missing legal entity or booking model errors"],
    controls: ["Price and quantity tolerance checks vs. market data", "Four-eyes approval for large or off-market tickets", "STP feeds straight from execution venues", "Trade capture within minutes-of-execution SLA"],
    reg: "Records must be reconstructable and time-stamped: MiFID II RTS 22/23 transaction and telephone recording, SEC 17a-3/17a-4 books and records, CFTC 1.31 retention."
  },
  {
    id: "validation",
    name: "Trade Validation",
    short: "Validate",
    icon: "✓",
    tagline: "Screening the deal before it spreads.",
    def: "Validation checks the captured trade against reference data, market data and firm policy: does the instrument exist, is the counterparty entitled to trade, are the dates and conventions coherent, is the price within market bounds? Failing trades are blocked here rather than infecting risk, settlement and accounting downstream.",
    inputs: ["Captured trade record", "Instrument and counterparty masters", "Market data (price bands, calendars)", "Credit and limit policies"],
    outputs: ["Validated trade ready for enrichment", "Exception queue for failed validations", "Correction / amendment audit trail"],
    systems: ["Trade validation engine", "Static data management (SIM/MDM)", "Market data platforms", "Exception workflow tooling"],
    risks: ["Invalid settlement or trade dates", "Trading with a sanctioned or defaulted counterparty", "Wrong day-count or calendar producing wrong accruals"],
    controls: ["Field-level schema and golden-source validation", "Automated date/calendar and holiday-centre checks", "Counterparty status screening (LEI validity, sanctions lists)", "Maker-checker on amendments"],
    reg: "Data quality obligations under EMIR Refit field validation, MiFID II transaction reporting accuracy rules (RTS 22), BCBS 239 principles for risk data aggregation."
  },
  {
    id: "risk",
    name: "Risk Checks",
    short: "Risk",
    icon: "⚖",
    tagline: "Does the trade fit within the fences?",
    def: "Pre-settlement risk checks confirm the trade keeps the desk within mandate and limits: counterparty credit exposure, desk and trader limits, concentration and country limits, VaR and stress additions, and pre-trade margin where applicable. A trade that breaches a limit must be escalated, not silently booked.",
    inputs: ["Validated trade", "Current position and exposure snapshots", "Limit structures by trader, desk, book, counterparty", "Collateral and margin models (SIMM, CSA terms)"],
    outputs: ["Limit check results with pass/breach flags", "Breach notifications to risk management", "Initial margin requirement estimate", "Updated intraday exposure"],
    systems: ["Pre-trade risk engine", "Limit management system", "Collateral & margin engines", "Intraday risk analytics"],
    risks: ["Limit breaches traded through (limits bypassed)", "Stale exposure data understating true usage", "Wrong netting set assignment mispricing margin"],
    controls: ["Hard-stop vs. soft-stop limit framework with escalation", "Independent limit owner sign-off for overrides", "Intraday exposure refresh and monitoring", "Regular back-testing of margin models"],
    reg: "Counterparty credit risk and margining under BCBS-IOSCO margin requirements for non-cleared derivatives, SA-CCR exposure measurement, SEC 15c3-1 net capital for broker-dealers."
  },
  {
    id: "confirmation",
    name: "Confirmation",
    short: "Confirm",
    icon: "⇄",
    tagline: "Both sides agree on the same deal.",
    def: "Confirmation is the legally significant agreement between the two counterparties on the economic terms of the trade. Mismatches here are the seed of settlement fails, disputed P&L and misstated risk, so modern flows confirm early and electronically — through matching platforms for OTC derivatives and standardised messaging for exchange-traded products.",
    inputs: ["Validated trade record with full economic terms", "Counterparty confirmation preferences", "ISDA Master Agreement / CSA or brokerage agreements"],
    outputs: ["Matched confirmation (electronic or paper)", "Exception report of unmatched or mismatched items", "Legally binding record supporting netting and enforcement"],
    systems: ["OMGEO CTM / DTCC ITP for exchange-listed", "MarkitWire, Traiana (CME) for OTC", "SWIFT MT518/MY statements", "Electronic confirmation platforms"],
    risks: ["Terms mismatch (notional, rate, date) undiscovered until settlement", "Confirmation sent to wrong counterparty contact", "Unconfirmed trades accumulating past SLA"],
    controls: ["Central matching with auto-match thresholds", "Aging monitors with escalation at T+0/T+1", "Affirmation deadlines (industry target: 100% affirmation by trade date +1)", "Independent recon of confirmations vs. booked trades"],
    reg: "EMIR Art. 12 portfolio reconciliation, CFTC 1.35 confirmation requirements, MiFID II best-execution and client confirmation obligations."
  },
  {
    id: "netting",
    name: "Netting",
    short: "Net",
    icon: "⊖",
    tagline: "Reducing gross obligations to what must actually move.",
    def: "Netting aggregates offsetting obligations to reduce the number and value of settlements: trade-level netting within a product, settlement netting per counterparty per day, payment netting across currencies, and close-out netting under ISDA on default. Netting cuts settlement risk, liquidity needs and operational volume.",
    inputs: ["Confirmed trade population", "Netting agreements (ISDA, CSA, giving-of-notice)", "Settlement calendar and cut-offs", "Currency and product netting eligibility"],
    outputs: ["Net settlement instructions per counterparty and currency", "Netted obligation schedule with value dates", "Reduced settlement volume for the custodian network"],
    systems: ["Settlement netting engine", "CLS for FX payment-versus-payment netting", "Clearing-house netting for listed derivatives", "Treasury / liquidity management systems"],
    risks: ["Netting set errors creating gross obligations", "Unenforceable close-out netting in some jurisdictions", "Right-way/wrong-way exposure masked by netting assumptions"],
    controls: ["Legal sign-off on netting enforceability by jurisdiction", "Automated netting set derivation from agreement data", "Daily reconciliation of net figures to gross trade population", "CLS membership and PVP settlement for FX"],
    reg: "Close-out netting recognition under national insolvency law, EMIR/BCBS-IOSCO exposure-netting rules, CLS legal certainty framework for FX."
  },
  {
    id: "clearing",
    name: "Clearing",
    short: "Clear",
    icon: "▣",
    tagline: "The clearing house stands between buyer and seller.",
    def: "Clearing is the process by which a central counterparty (CCP) becomes the buyer to every seller and the seller to every buyer through novation. The CCP manages counterparty risk through margin, default funds and default management. Post-GFC regulation mandates clearing for standardised OTC derivatives and centralises it for listed products.",
    inputs: ["Confirmed (or cleared-eligible) trades", "Membership agreements with the CCP", "Margin methodologies (SPAN, VaR-based, SIMM)", "Collateral eligibility schedules"],
    outputs: ["Novated positions with the CCP", "Initial and variation margin calls", "Cleared trade registration and position reports", "Default fund contributions"],
    systems: ["FICC, LCH, CME, Eurex, ICE clearing links", "OMS clearing gateways (FIX)", "Margin and collateral management systems", "DTCC GTR trade reporting feeds"],
    risks: ["Procyclicality of margin calls in stressed markets", "Concentration risk on systemically important CCPs", "Wrong-way exposure between member and CCP collateral"],
    controls: ["Daily margin monitoring and simulation (back-testing)", "Collateral diversification and eligibility limits", "Recovery and wind-down planning", "Independent review of CCP exposures and default funds"],
    reg: "EMIR clearing obligation and CCP recognition, Dodd-Frank Title VII, CFTC 39.x CCP standards, PFMI (CPMI-IOSCO) principles for financial market infrastructures."
  },
  {
    id: "settlement",
    name: "Settlement",
    short: "Settle",
    icon: "⇌",
    tagline: "Delivery versus payment — the moment of truth.",
    def: "Settlement is the final exchange of assets and cash. The gold standard is delivery-versus-payment (DVP): securities and cash move simultaneously through CSDs and ICSDs (Euroclear, Clearstream, DTC) so neither party is exposed to receiving one leg without the other. T+1 in North America (since May 2024) and T+2 in Europe compress the window for everything upstream.",
    inputs: ["Net settlement instructions", "Standing settlement instructions (SSI) from the counterparty master", "Securities positions at custodians/CSDs", "Cash projections by currency and account"],
    outputs: ["Matched and settled instructions (DVP)", "Settlement confirmations / MT548 status advice", "Updated custody positions and cash balances", "Fail records for unmatched or unfunded instructions"],
    systems: ["CSDs (DTC, Euroclear, Clearstream, SIX)", "SWIFT MT540-548 messaging", "Custody platforms and sub-custodian networks", "CLS for FX", "T2 (TARGET2) / CHIPS for cash leg"],
    risks: ["Settlement fails from mismatched instructions or missing stock/cash", "Herstatt (FX settlement) risk without PVP", "Custodian operational errors and failed chains", "Buy-in exposure under CSDR penalty regime"],
    controls: ["SSI data quality management with vendor validation (e.g. ALERT)", "Instruction matching at T+0 with fail-chase workflows", "CSDR cash penalties monitoring and buy-in management", "Funding checks before value date, PVP via CLS for FX"],
    reg: "CSDR settlement discipline regime (penalties, buy-ins), T+1 readiness expectations from SEC/CCG, PFMI DVP standards, SFTR for securities financing settlement reporting."
  },
  {
    id: "accounting",
    name: "Accounting",
    short: "Account",
    icon: "₪",
    tagline: "Turning economics into accounting events.",
    def: "Accounting translates each trade and its lifecycle events into accounting events: trade-date or settlement-date booking, accruals, premium amortisation, hedge accounting assessment, day-one P&L policy, fair-value hierarchy classification. The accounting policy applied determines how the same trade appears in the financial statements.",
    inputs: ["Settled trades and position files", "Accounting policy manual (IFRS 9 / US GAAP / ASC 815)", "Market data for fair valuation", "Corporate action and coupon event calendars"],
    outputs: ["Accounting events and journal entry files", "Accrual and amortisation schedules", "Fair-value hierarchy tagging (L1/L2/L3)", "Sub-ledger balances by book, currency and legal entity"],
    systems: ["Investment accounting sub-ledgers (e.g. Accenture ALIP, FIS, SS&C Geneva)", "ERP general ledger interfaces", "Valuation engines and pricing services", "Accounting policy rules engines"],
    risks: ["Wrong classification (FVPL vs FVOCI vs amortised cost)", "Missed accruals on coupons, swaps and repos", "Day-one P&L recognition errors", "Trade-date vs settlement-date policy breaches"],
    controls: ["Accounting policy decision trees embedded in the sub-ledger", "Monthly SOX-controlled reconciliation of sub-ledger to GL", "Independent price verification (IPV) feeding valuation", "Judgment log and technical accounting review for L3"],
    reg: "IFRS 9 / IFRS 13 fair value measurement, US GAAP ASC 815/820, SOX 404 controls over financial reporting, Basel Pillar disclosures for capitalised items."
  },
  {
    id: "ledger",
    name: "Ledger Posting",
    short: "Ledger",
    icon: "≡",
    tagline: "Sub-ledgers roll up into the general ledger.",
    def: "Ledger posting moves summarised sub-ledger activity into the general ledger through controlled journal entries: standard journals from accounting events, manual journals with approval, and revaluation or accrual journals at period end. Chart-of-account design determines whether the GL can answer risk and regulatory questions without manual mapping.",
    inputs: ["Sub-ledger journal files with accounting events", "Chart of accounts and entity mapping", "Period-end calendar and cut-off schedule", "FX rate tables for translation"],
    outputs: ["Posted journal entries in the GL", "Trial balance by legal entity and currency", "Intercompany elimination entries", "GL drill-back from balance to source trade"],
    systems: ["General ledger (SAP, Oracle, Workday)", "Financial consolidation platforms", "Journal workflow and approval tools", "Data warehouse feeding management reporting"],
    risks: ["Broken period-end cut-off (trades in wrong period)", "FX translation errors across entity stacks", "Unposted or duplicated journals", "Lost drill-back: balances that cannot be explained to trades"],
    controls: ["Automated interface controls with record counts and hash totals", "Segregation of duties on manual journal approval", "Balance-sheet reconciliations with aging of unexplained items", "Drill-back testing from GL to sub-ledger to trade"],
    reg: "SOX ITGC and application controls, IFRS/US GAAP presentation requirements, local statutory reporting frameworks (e.g. Reg S-X, ESEF)."
  },
  {
    id: "recon",
    name: "Reconciliation",
    short: "Reconcile",
    icon: "⇋",
    tagline: "Proving that every record agrees with every other record.",
    def: "Reconciliation independently verifies that positions, cash and P&L agree across systems and counterparties: broker vs. internal positions, nostro accounts vs. expected cash, depository vs. internal custody, sub-ledger vs. GL. Breaks are the operating signals of the middle office — every break is either an error, a timing difference or a control failure.",
    inputs: ["Internal positions and cash records", "External statements (brokers, custodians, depositaries)", "Expected cash projections from settlement engine", "Prior-day closing balances"],
    outputs: ["Matched populations with item-level proof", "Break reports with root-cause codes and aging", "Cash and stock investigation queues", "Sign-off packs for financial and regulatory reporting"],
    systems: ["Recon platforms (Duco, FIS IntelliMatch, SmartStream TLM)", "Nostro and depot reconciliations", "Statement ingestion (SWIFT MT950/535, APIs)", "Break workflow and escalation tooling"],
    risks: ["Aged, unreconciled balances concealing fraud or error", "Cash breaks masking settlement fails", "Security breaks from corporate action processing errors", "Recon performed on stale or incomplete data"],
    controls: ["Daily cash/stock recon with same-day break aging targets", "Risk-based materiality thresholds for investigation", "Independent review and sign-off of recon outputs", "Trend analysis of break root causes feeding remediation"],
    reg: "Client asset protection rules (SEC 15c3-3, FCA CASS), SOX reconciliation controls, custody standards under AIFMD depositary duties."
  },
  {
    id: "regreport",
    name: "Regulatory Reporting",
    short: "Reg Rpt",
    icon: "⇪",
    tagline: "The lifecycle's final exam, submitted to supervisors.",
    story: "This is where the whole pipeline becomes externally visible. A rejected report is the regulator telling you where your data quality actually is.",
    story: "Reconciliation is the immune system of the post-trade world: it never makes the process faster, but it is the only thing standing between an error and a misstatement.",
    story: "The GL is where operations becomes financial truth. If the drill-back from balance to trade breaks here, every number above it is an assertion, not a fact.",
    story: "The same trade can be P&L or OCI, on-balance-sheet or off, depending on policy applied here. Accounting judgment lives at this step.",
    story: "Until settlement, the trade is still just a promise. This is where the promise becomes cash and stock — and where T+1 has compressed the margin for error to almost nothing.",
    story: "Novation converted counterparty risk from a bilateral web into a mutualised, margined utility — the single biggest structural change of post-crisis markets.",
    story: "Netting is pure value creation: same trades, fewer payments, less risk, less liquidity consumed.",
    story: "Unconfirmed trades are unenforceable claims. The confirmation backlog is one of the oldest and most predictive operational risk indicators.",
    story: "Limits only work if they are checked before the trade ages. This is the last gate between a trade and unmanaged exposure.",
    story: "Every error caught here costs minutes; the same error caught at settlement costs days, and at reporting, fines.",
    story: "Everything downstream — risk, settlement, accounting, reporting — consumes this record. Capture quality is the ceiling on data quality everywhere else.",
    def: "Regulatory reporting converts the operational record into supervisory submissions: transaction reports, trade repository submissions, position and exposure filings. Accuracy is judged against both the trade record and the regulation's validation rules — rejected, inaccurate or late reports carry fines, so reporting quality is a board-level control.",
    inputs: ["Validated trade and lifecycle event data", "Regulatory field mappings (EMIR, MiFIR, SFTR, CFTC)", "Legal entity, UTI and LEI reference data", "Delegated reporting agreements where applicable"],
    outputs: ["Transaction and TR submissions with acknowledgement", "Error and rejection queues with remediation workflow", "Back-reporting of corrections within regulatory deadlines", "Regulatory MI: submission rates, error rates, aging"],
    systems: ["Trade repositories (DTCC GTR, REGIS-TR, ANACRDNA)", "ARM/APA transaction reporting arms", "Regulatory reporting hubs and rules engines", "Data lineage and quality monitoring platforms"],
    risks: ["Missing or wrong UTI/LEI causing pairing failures", "Late or omitted reports on delegated reporting failures", "Field mapping drift after upstream system changes", "Inconsistent data between TRs and books"],
    controls: ["Pre-submission validation against regulator schemas", "Reconciliation of reported population vs. trade population (completeness)", "Delegated reporting oversight with vendor due diligence", "Error root-cause taxonomy feeding data quality remediation"],
    reg: "EMIR/EMIR Refit, MiFIR transaction reporting (RTS 22) and MoR obligations, SFTR, CFTC Parts 43/45/46, SEC 15c3-3 and CAT reporting."
  }
];

/* --------------------------------------------------------------------------
   2. Asset class modules
   -------------------------------------------------------------------------- */
const ASSET_CLASSES = [
  {
    id: "equities", name: "Equities", icon: "▤",
    summary: "Exchange-traded shares. High STP, T+1 settlement in North America, corporate-action-heavy.",
    flow: ["Order in OMS/EMS → exchange or MTF execution", "Trade capture with execution venue & price", "Central matching via DTCC CTM/ITP", "DVP settlement at CSD (T+1 US/Canada, T+2 Europe)", "Position and P&L update, ledger posting"],
    cash: "Purchase debits settlement cash on T+1; sales credit cash. Dividend income accrued ex-date, paid pay-date. FX conversion for non-USD listings.",
    settle: "DVP through CSDs (DTC, Euroclear, Clearstream). Same-day and T+0 possible for special situations. CSDR penalties apply in Europe.",
    accounting: "Classified FVPL (trading) or FVOCI (strategic, IFRS 9). Daily mark-to-market through P&L or OCI. Settlement-date vs trade-date policy per standard.",
    reporting: "MiFIR transaction reporting (RTS 22 fields), SEC CAT for US markets, EMIR N/A (equities not in clearing scope), short-sale and position disclosures."
  },
  {
    id: "fixedincome", name: "Fixed Income", icon: "▥",
    summary: "Bonds traded OTC or on venues. Accrued interest, clean/dirty prices, and calendar complexity define operations.",
    flow: ["RFQ or dealer execution, trade capture with yield/price convention", "Validation of day-count, coupons, calendars", "Confirmation with dealer (MT518 / vendor platform)", "DVP settlement including accrued interest", "Coupon accruals and amortisation of premium/discount"],
    cash: "Dirty price settlement = clean price + accrued interest. Semi-annual or quarterly coupons based on day-count (ACT/ACT, 30/360). Redemption at maturity or call.",
    settle: "DVP via Euroclear/Clearstream/Fedwire. T+1 typical for US Treasuries and corporates; T+2 in Europe. NEW issue settlement varies.",
    accounting: "Amortised cost (HTM) or FVPL/FVOCI per business model test. Effective interest method for premium/discount amortisation. Credit impairment under ECL (IFRS 9) / CECL (US GAAP).",
    reporting: "MiFIR for EU trades, TRACE for US corporates, TRAX. Holdings disclosure for funds; EMIR only for credit/interest derivatives, not cash bonds."
  },
  {
    id: "fx", name: "Foreign Exchange", icon: "⇄",
    summary: "The largest market by volume. Spot, forwards, swaps, NDFs — with settlement risk managed by CLS.",
    flow: ["Price-taking on dealer platforms (EBS, Refinitiv Matching) or RFQ", "Trade capture with currency pair, rate, value date", "Confirmation matching (CLSTradematch, vendor platforms)", "PVP settlement via CLS for CLS-eligible pairs", "Nostro reconciliation for non-CLS legs"],
    cash: "Two cash legs in two currencies settling on value date. Forwards embed forward points; NDFs settle the difference in a single currency at fixing.",
    settle: "CLS eliminates Herstatt risk via payment-versus-payment. Non-CLS currencies settle bilaterally across nostro networks with full settlement risk.",
    accounting: "Spot/forward positions marked at closing rates. Realised FX on settlement, unrealised translation at period end. Hedge accounting for designated cash-flow hedges (IAS 39/ASC 815).",
    reporting: "FX derivatives within EMIR/CFTC scope (forwards/swaps). MiFIR for FX options. Position reporting for FX exposure limits; local central bank reporting (e.g. Japan MoF)."
  },
  {
    id: "futures", name: "Futures", icon: "▦",
    summary: "Exchange-traded, centrally cleared, marked-to-market daily through variation margin.",
    flow: ["Order to exchange via clearing member", "Novation to CCP at clearing (LCH, CME)", "Daily variation margin settlement at Mark-to-Market price", "Position roll at expiry or physical/cash delivery", "Broker statement reconciliation daily"],
    cash: "Initial margin posted once, varied daily by price moves. Gains/losses settle in cash daily — no accruals like OTC. Delivery or cash-settlement at expiry.",
    settle: "No bilateral settlement: the CCP pays and collects daily. Physical delivery through clearing-linked delivery process for commodity/bond futures.",
    accounting: "FVPL with daily variation margin flowing through P&L (no settlement-date deferral). Margin balances are receivable/payable assets, not the position value.",
    reporting: "CFTC Parts 43/45 for US, EMIR for EU-cleared contracts, position limit reporting (CFTC 180.x, MiFIR position limits)."
  },
  {
    id: "options", name: "Options", icon: "◈",
    summary: "Non-linear payoffs mean premium accounting, greeks in risk, and exercise/assignment operations.",
    flow: ["Exchange-listed or OTC execution", "Premium settlement T+1 (exchange) or negotiated (OTC)", "Clearing for listed; bilateral CSA margin for OTC", "Position management with greeks (delta, gamma, vega)", "Exercise, assignment or expiry processing"],
    cash: "Buyer pays premium up front; seller receives it. Exercise triggers delivery of underlying or cash equivalent. American-style exercise can happen any business day.",
    settle: "Listed: via OCC/clearing house. OTC: premium bilaterally, physical or cash settlement at exercise per terms.",
    accounting: "Premium recorded, then marked at fair value through P&L (FVPL). Written options at premium received, fair-valued. Hedge accounting only for designated options (cash-flow hedges).",
    reporting: "MiFIR RTS 22 with option-specific fields (strike, expiry, exercise style), CFTC Parts 43/45, exchange large-trader reporting (LTSE/OCC)."
  },
  {
    id: "irs", name: "Interest Rate Swaps", icon: "∿",
    summary: "The largest OTC derivative class. Mandated clearing, SOFR/ESTR transition reshaped conventions.",
    flow: ["Execution on SEF/MTF or voice with dealer", "Trade capture with legs, accrual conventions, fixing schedules", "Clearing mandate: novated to LCH/Eurex/CME for standardised IRS", "Periodic coupon exchanges netted per leg", "Valuation with bootstrapped curves, XVA desks applying CVA/DVA"],
    cash: "Fixed vs floating leg exchange, netted per leg per period. Day-count conventions (ACT/360, 30/360) and fixing calendars (SOFR, ESTR) drive flows.",
    settle: "Cleared: margin and variation through CCP. Uncleared: bilateral CSA collateral, settlement across RTGS systems on coupon dates.",
    accounting: "FVPL unless hedge accounting applies (fair-value or cash-flow hedges). Hedge documentation, effectiveness assessment (prospective/retrospective), rebalancing events.",
    reporting: "EMIR full lifecycle reporting with UTI pairing, CFTC Parts 43/45 (real-time and TR), MiFIR where traded on venue."
  },
  {
    id: "creditderivs", name: "Credit Derivatives", icon: "⛁",
    summary: "CDS and index products transferring credit risk. Auction-based settlement and credit event mechanics.",
    flow: ["Execution via SEF or voice", "Capture of reference entity, tenor, upfront/running spread", "Clearing mandate for standardised CDS/index (ICE, LCH)", "Quarterly fixed payments with upfront adjustment", "Credit event handling: auction settlement or physical delivery"],
    cash: "Upfront + quarterly running premium. On credit event: auction-based cash settlement percentage or physical delivery of deliverable obligations.",
    settle: "Cleared through ICE/LCH with CCP margin. Credit events settled via ISDA Credit Derivatives Determinations Committee auctions.",
    accounting: "FVPL for non-hedges. Hedging designations complex — macro hedges of credit portfolios. Day-one P&L deferral for non-quoted inputs.",
    reporting: "EMIR/CFTC full lifecycle, DTCC GTR credit event notices, MiFIR for venue trades."
  },
  {
    id: "repos", name: "Repos", icon: "⌗",
    summary: "Collateralised funding. Trade as sale+repurchase economically, or as financing — treatment depends on the standard.",
    flow: ["Execution with dealer/tri-party agent", "Capture: start date, termination, haircut, collateral CUSIPs", "Collateral selection and allocation (triparty or bilateral)", "Settlement: DVP of collateral against cash, reverse at close", "Margin maintenance as market moves"],
    cash: "Cash leg lent at repo rate, repaid with interest at termination. Haircuts protect the cash lender. Tri-party agents (BONY, JPM) manage collateral pools.",
    settle: "DVP in/out at start and close via CSDs. Tri-party or delivery-repo (DVP). FICC netting for US government repos.",
    accounting: "IFRS 9: generally secured financing (asset stays on book, cash liability recognised) if repurchase fixed — sale accounting only if control passes. Sale/repo accounting differences between IFRS and US GAAP for certain structures.",
    reporting: "SFTR double-sided reporting to TRs (DTCC, REGIS-TR) with UTI and collateral fields, EMIR for derivative-style, FICC regulatory reporting."
  },
  {
    id: "seclending", name: "Securities Lending", icon: "◧",
    summary: "Temporary transfer of securities against collateral, driven by short demand and financing needs.",
    flow: ["Lend via agent lender or principal desk", "Collateral (cash or non-cash) allocated with haircut/concentration limits", "DVP settlement of loan and collateral", "Daily mark-to-market and margin/collateral top-ups", "Recall for corporate action votes or proxy needs"],
    cash: "Lending fees accrued daily on loan value. Cash collateral reinvested; borrower paid reinvestment rate, lender keeps spread. Recall and returns settle DVP.",
    settle: "DVP via agent platforms (SL-x, EquiLend). Returns on demand — settlement date driven by recall/return cycle, not fixed calendar.",
    accounting: "Securities remain on lender's balance sheet (secured borrowing by borrower). Loan fees as income; collateral reinvestment income separately recognised.",
    reporting: "SFTR full reporting with loan and collateral UTIs, SEC Rule 15c2-1 for US broker-dealers, agent lender regulatory reporting."
  },
  {
    id: "commodities", name: "Commodities", icon: "⛏",
    summary: "Physical and derivative markets — futures, forwards, options, with delivery logistics and quality specs.",
    flow: ["Exchange futures or OTC forwards/swaps", "Capture with delivery location, quality spec, unit", "Clearing via CME/LME/ICE depending on product", "EFP (exchange-for-physical) for converting to physical", "Delivery or cash settlement at expiry"],
    cash: "Daily variation margin on futures. Physical trades settle on delivery terms (Incoterms for physical logistics). Options premium up-front.",
    settle: "Cash-settled to index for financial contracts; physical delivery through exchange delivery process or bilateral logistics for OTC.",
    accounting: "FVPL for derivative positions. Own-use exemption (IFRS 9) possible for physical consumption contracts. Embedded derivative analysis in physical contracts.",
    reporting: "CFTC Parts 43/45 and position limits, EMIR for EU, REMIT for energy wholesale markets, exchange delivery notices."
  }
];

/* --------------------------------------------------------------------------
   3. Data lineage nodes
   -------------------------------------------------------------------------- */
const LINEAGE_NODES = [
  {
    id: "trader", label: "Trader", sub: "Human decision", x: 60, y: 40,
    source: "Trader intent: order ticket, strategy rationale, voice or chat instruction.",
    transforms: "Natural-language intent converted into a structured order: instrument, side, quantity, limit/stop, time-in-force.",
    controls: "Pre-trade compliance, mandate checks, four-eyes on large tickets.",
    deps: ["Order"], story: "Everything downstream is a projection of this moment. If intent and record diverge here, every control after it inherits the error."
  },
  {
    id: "order", label: "Order", sub: "OMS / EMS", x: 230, y: 40,
    source: "OMS order object: instrument, side, qty, price type, account, desk, time-in-force.",
    transforms: "Order routed via FIX to venues; partial fills aggregated; order state machine (new → partial → filled → done-for-day).",
    controls: "Fat-finger limits, duplicate order checks, order audit trail retained per MiFID II.",
    deps: ["Execution"], story: "The order is the bridge between human intent and market execution. Its audit trail proves who did what, when."
  },
  {
    id: "execution", label: "Execution", sub: "Venue fills", x: 400, y: 40,
    source: "Execution report from venue: fill price, quantity, timestamp, venue MIC.",
    transforms: "Executions allocated across accounts (block → allocations); composite trades assembled; average price computed.",
    controls: "Venue-vs-internal recon of executions; allocation approval before booking.",
    deps: ["Booking"], story: "Execution is the market's ground truth. Recon of venue fills to internal captures is a first-line data quality control."
  },
  {
    id: "booking", label: "Booking", sub: "Trade capture", x: 570, y: 40,
    source: "Booked trade record: all economic terms, legal entity, book, counterparty LEI.",
    transforms: "Enrichment with static data, SSI, netting set; validation against reference data; confirmation matching initiated.",
    controls: "Validation engine rules, maker-checker, STP rate monitoring.",
    deps: ["Risk", "Settlement"], story: "Booking is where the trade acquires its operational identity. Booking errors propagate to every downstream record."
  },
  {
    id: "risk", label: "Risk", sub: "Exposure & limits", x: 570, y: 160,
    source: "Position and exposure feeds from booking and market data.",
    transforms: "Aggregation to desks/counterparties; VaR/stress computation; margin calculation (SIMM/SPAN); limit usage.",
    controls: "Independent price verification, limit breach escalation, model validation.",
    deps: ["Settlement"], story: "Risk consumes booking but never owns it — risk must be a consumer of the same golden-source trade data, not a parallel book."
  },
  {
    id: "settlement", label: "Settlement", sub: "Cash & stock", x: 570, y: 280,
    source: "Settlement instructions, SSI database, custody and nostro balances.",
    transforms: "Netting, matching, DVP instruction generation, status tracking, fail management.",
    controls: "SSI data quality controls, instruction matching T+0, fail aging monitors.",
    deps: ["Accounting"], story: "Settlement converts contractual obligations into cash and stock movement — the economic reality the ledger must mirror."
  },
  {
    id: "accounting", label: "Accounting", sub: "Sub-ledger events", x: 570, y: 400,
    source: "Accounting event feed: trades, settlements, accruals, valuations, corporate actions.",
    transforms: "Policy application (classification, accrual, hedge accounting), journal generation, valuation hierarchy tagging.",
    controls: "Policy rules engines, SOX-controlled sub-ledger to GL recon, IPV feeding valuations.",
    deps: ["Ledger"], story: "Accounting applies judgment to operational facts. The same trade can look different in P&L depending on classification — lineage must preserve the policy trail."
  },
  {
    id: "ledger", label: "General Ledger", sub: "Financial system of record", x: 570, y: 520,
    source: "Journal entries from sub-ledgers, manual journals, revaluation and accrual batches.",
    transforms: "Posting to chart of accounts, entity consolidation, FX translation, eliminations.",
    controls: "Interface controls (record counts, hash totals), journal approval workflow, balance-sheet reconciliation.",
    deps: ["Regulatory"], story: "The GL is the financial system of record. Regulatory capital and financial statements both draw from it — so its integrity is existential."
  },
  {
    id: "regulatory", label: "Regulatory Reporting", sub: "Supervisory submissions", x: 570, y: 640,
    source: "Regulatory populations from GL, sub-ledgers, risk and trade repositories.",
    transforms: "Field mapping to regulatory schemas, validation against rules, submission and acknowledgement tracking.",
    controls: "Completeness reconciliations, pre-submission validation, delegated reporting oversight.",
    deps: [], story: "The regulator sees the end of the pipeline. When they reject a report, they are auditing every link that produced it."
  }
];

/* --------------------------------------------------------------------------
   4. Exception management catalogue
   -------------------------------------------------------------------------- */
const EXCEPTIONS = [
  { type: "Failed Trades", sev: "high", detect: "Settlement instruction unmatched at T+0; counterparty fail notice; custodian status reports (MT548 NAF/NAWM)", impact: "Market exposure if trade not replaced; CSDR penalties; buy-in risk; client cash drag", workflow: "Same-day chase → counterparty contact → amendment or reinstruction → escalation at T+1 → buy-in decision at CSDR threshold", metric: "Fail rate % of trades, average fail age, penalty cost" },
  { type: "Settlement Breaks", sev: "high", detect: "Depot/security reconciliation mismatch; expected vs actual position variance; unmatched DVP", impact: "Incorrect holdings feeding NAV and risk; potential client over/under-delivery", workflow: "Root-cause the leg (missing stock vs wrong SSI) → correct and reinstruct → aged-break escalation → write-off process if unrecoverable", metric: "Break count and value by age bucket, resolution SLA" },
  { type: "Cash Breaks", sev: "med", detect: "Nostro recon variance vs expected cash projection; MT950 vs internal cash ledger", impact: "Misstated liquidity, funding surprises, hidden settlement fails, P&L noise", workflow: "Match residual to candidate items → investigate interest/charges → correct projection model → aged-break escalation", metric: "Unmatched cash items by value, nostro recon rate" },
  { type: "Corporate Action Issues", sev: "med", detect: "Late election capture; position entitlement vs custodian notification variance; GCA/ICA platform alerts", impact: "Wrong entitlements to clients, missed elections, dividend loss, position value errors", workflow: "Validate entitlement against announcement → capture elections with deadline monitoring → reconcile post-event positions → compensate clients where required", metric: "Election capture rate, entitlement breaks, late-notification incidents" },
  { type: "Currency Mismatches", sev: "med", detect: "FX position vs cash position inconsistency; settlement currency vs trade currency mismatch; Nostro currency gaps", impact: "Unhedged FX exposure, settlement failure from wrong-currency funding, translation noise in P&L", workflow: "Identify trade vs settlement currency divergence → correct settlement currency → hedge residual FX exposure → update static data", metric: "FX settlement fails, currency mismatch count, hedging slippage" },
  { type: "Static Data Problems", sev: "high", detect: "Validation engine rejects; SSI bounce-backs; LEI expiry; missing maturity/coupon schedules", impact: "Root cause of downstream failures across settlement, reporting and accounting — the most expensive error class", workflow: "Data quality dashboard triage → source correction at golden source → back-correction of affected records → error taxonomy feeding prevention", metric: "Data quality score, % rejects due to static data, time-to-fix" }
];

/* --------------------------------------------------------------------------
   5. Quiz bank
   -------------------------------------------------------------------------- */
const QUIZZES = [
  {
    title: "Trade Lifecycle Fundamentals",
    questions: [
      { q: "What is the primary purpose of trade confirmation?", opts: ["To settle the trade in cash", "To obtain the counterparty's legally binding agreement on trade terms", "To calculate initial margin", "To report the trade to the regulator"], a: 1, why: "Confirmation is the legal agreement on economics. Without it, netting is unenforceable and disputes have no basis. Settlement, margin and reporting all assume confirmed terms." },
      { q: "Delivery-versus-payment (DVP) eliminates which risk?", opts: ["Market risk on the security", "Principal risk — paying without receiving the asset", "Counterparty credit risk on derivatives", "FX translation risk"], a: 1, why: "DVP makes the two legs atomic: cash and securities move simultaneously or not at all, eliminating principal (one-legged) risk. Market and derivative credit risks are separate problems." },
      { q: "In the trade lifecycle, netting sits between which two steps?", opts: ["Trade capture and validation", "Confirmation and clearing", "Settlement and accounting", "Risk checks and capture"], a: 1, why: "Netting aggregates confirmed obligations before clearing/settlement, reducing volume and value that must actually move." },
      { q: "A trader books a trade but leaves the settlement date blank. Where should this be caught first?", opts: ["At settlement, by the custodian", "At regulatory reporting", "At the trade validation stage", "At year-end audit"], a: 2, why: "Validation is the earliest filter — incomplete or incoherent terms should be blocked before enrichment, confirmation or any downstream use." }
    ]
  },
  {
    title: "Settlement & Operations",
    questions: [
      { q: "Herstatt risk in FX settlement is eliminated by:", opts: ["Netting within one currency", "Payment-versus-payment through CLS", "T+1 settlement", "Posting initial margin"], a: 1, why: "CLS settles both currency legs simultaneously through PVP, so neither party pays out without receiving the other side." },
      { q: "CSDR's settlement discipline regime introduced which mechanisms in Europe?", opts: ["Initial margin and default funds", "Cash penalties and mandatory buy-ins", "Trade confirmation SLAs", "Capital add-ons for fails"], a: 1, why: "CSDR penalises settlement fails with cash penalties and provides for mandatory buy-ins — a direct cost of operational failure." },
      { q: "North American equities moved to T+1 in May 2024. The main operational consequence was:", opts: ["Longer settlement windows", "Compressed time for affirmation, netting and funding decisions", "Abolition of central clearing", "End of corporate actions"], a: 1, why: "T+1 halves the window for every step between execution and settlement, pushing affirmation, netting and funding toward trade date." },
      { q: "A nostro reconciliation break means:", opts: ["The sub-ledger disagrees with the GL", "Expected cash disagrees with the correspondent bank's statement", "Two counterparties disagree on trade terms", "A trade failed validation"], a: 1, why: "Nostro = 'ours' account at the correspondent bank. Breaks mean projected and actual cash diverge — an operational red flag for funding and fails." }
    ]
  },
  {
    title: "Accounting & Reporting",
    questions: [
      { q: "Under IFRS 9, a government bond held to collect cash flows and principal is likely classified as:", opts: ["Fair value through profit and loss", "Fair value through OCI", "Amortised cost", "Held for trading"], a: 2, why: "The business model (hold to collect) and cash-flow characteristics (principal + interest) point to amortised cost measurement." },
      { q: "A journal entry debiting 'Trading Assets' and crediting 'Payables to Brokers' most likely records:", opts: ["A corporate action", "A security purchase settling (or booked) with cash due", "A dividend receipt", "An FX hedge"], a: 1, why: "Debiting an asset and crediting a payable is the classic purchase entry — the cash settles on value date, flipping the payable to a cash credit." },
      { q: "Delegated reporting under EMIR means:", opts: ["The CCP reports instead of the regulator", "One counterparty (often the dealer) reports on behalf of both parties", "Regulators report to each other", "Reporting is optional for funds"], a: 1, why: "Delegation lets a counterparty (typically the more operationally mature dealer) report for both sides — but the delegating party retains legal responsibility for completeness." },
      { q: "Why is 'drill-back' from GL balance to source trade important?", opts: ["It reduces settlement time", "It proves every reported balance is supported by real transactions", "It lowers margin requirements", "It automates confirmations"], a: 1, why: "Drill-back is the audit trail that makes balances explainable — without it, errors, duplicates and omissions hide inside aggregate numbers." }
    ]
  }
];

/* --------------------------------------------------------------------------
   6. Why-it-matters statistics (industry-sourced, labelled)
   -------------------------------------------------------------------------- */
const STATS = [
  { value: "130", suffix: "T+", label: "Annual settlement value through Euroclear group alone", src: "Euroclear annual figures" },
  { value: "$2.2", suffix: "T", label: "Average daily cleared volume across US equity markets", src: "SIFMA market data" },
  { value: "24", suffix: "hrs", label: "Settlement cycle in North America since May 2024", src: "SEC T+1 rule" },
  { value: "$10", suffix: "B+", label: "Cumulative regulatory fines for transaction reporting failures since 2015", src: "Public enforcement actions" }
];
