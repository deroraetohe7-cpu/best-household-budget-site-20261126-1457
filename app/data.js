/* Ledgerly data: the Alvarez household's November 2026 budget.
   A fictional family of four; every figure belongs to their budget. */

window.LEDGERLY = {
  household: 'The Alvarez household',
  month: 'November 2026',
  income: 6850,
  incomeSources: [
    { source: 'Mara — salary (take-home)', amount: 3950 },
    { source: 'Dev — salary (take-home)', amount: 2650 },
    { source: 'Weekend market stall', amount: 250 },
  ],
  // Monthly budget: planned vs actually spent so far in November
  categories: [
    { name: 'Housing (rent)', planned: 1950, spent: 1950 },
    { name: 'Groceries', planned: 820, spent: 764 },
    { name: 'Transport', planned: 640, spent: 588 },
    { name: 'Utilities', planned: 310, spent: 296 },
    { name: 'Dining out', planned: 380, spent: 412 },
    { name: 'Entertainment', planned: 240, spent: 198 },
    { name: 'Health & pharmacy', planned: 290, spent: 341 },
    { name: 'Clothing', planned: 150, spent: 96 },
    { name: 'Kids & school', planned: 220, spent: 204 },
    { name: 'Everything else', planned: 210, spent: 171 },
  ],
  savingsPlanned: 1430,
  // Recent transactions, November 2026
  transactions: [
    { date: 'Nov 26', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: 148 },
    { date: 'Nov 25', desc: 'Bus passes, both', cat: 'Transport', amount: 96 },
    { date: 'Nov 24', desc: 'Electric bill', cat: 'Utilities', amount: 132 },
    { date: 'Nov 23', desc: 'Pizza night (takeaway)', cat: 'Dining out', amount: 46 },
    { date: 'Nov 22', desc: 'Cinema, family of four', cat: 'Entertainment', amount: 58 },
    { date: 'Nov 21', desc: 'Pharmacy — inhaler refill', cat: 'Health & pharmacy', amount: 42 },
    { date: 'Nov 20', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: 161 },
    { date: 'Nov 19', desc: 'Fuel', cat: 'Transport', amount: 54 },
    { date: 'Nov 18', desc: 'School trip — science museum', cat: 'Kids & school', amount: 64 },
    { date: 'Nov 17', desc: 'Internet & phone', cat: 'Utilities', amount: 118 },
    { date: 'Nov 15', desc: 'Winter coats, two', cat: 'Clothing', amount: 96 },
    { date: 'Nov 14', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: 139 },
    { date: 'Nov 12', desc: 'Birthday dinner out', cat: 'Dining out', amount: 87 },
    { date: 'Nov 10', desc: 'Dentist check-up', cat: 'Health & pharmacy', amount: 75 },
    { date: 'Nov 08', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: 152 },
    { date: 'Nov 05', desc: 'Rent', cat: 'Housing (rent)', amount: 1950 },
    { date: 'Nov 03', desc: 'Fuel', cat: 'Transport', amount: 51 },
    { date: 'Nov 01', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: 164 },
  ],
  // Savings goals
  goals: [
    { name: 'Emergency fund', target: 10000, saved: 6400, note: 'Six months of essentials, for peace of mind.' },
    { name: 'Summer holiday', target: 3000, saved: 1850, note: 'A week by the sea in July 2027.' },
    { name: 'Next car', target: 12000, saved: 4200, note: 'Replace the 2014 hatchback before it gives up.' },
  ],
  // Monthly income vs spending, Jan–Nov 2026
  months: [
    { m: 'Jan', income: 6600, spent: 5780 }, { m: 'Feb', income: 6600, spent: 5410 },
    { m: 'Mar', income: 6850, spent: 5620 }, { m: 'Apr', income: 6850, spent: 5340 },
    { m: 'May', income: 6850, spent: 5690 }, { m: 'Jun', income: 7100, spent: 6120 },
    { m: 'Jul', income: 6850, spent: 5980 }, { m: 'Aug', income: 6850, spent: 5560 },
    { m: 'Sep', income: 6850, spent: 5210 }, { m: 'Oct', income: 6850, spent: 5390 },
    { m: 'Nov', income: 6850, spent: 5020 },
  ],
};
