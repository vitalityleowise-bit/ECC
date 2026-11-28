/* Points de service, bonus, transport, commissions, rôles : node tests/points.test.js */
'use strict';
const assert = require('assert');
const J = require('../js/core.js');
require('../js/store.js');
J.save = () => {};
let n = 0;
const t = (name, fn) => { fn(); n++; console.log('  ✓ ' + name); };
const balanced = () => assert.ok(J.trialBalance(J.db.entries, J.db.accounts).balanced, 'balance déséquilibrée');
const sol = (code) => (J.trialBalance(J.db.entries, J.db.accounts).rows.find((r) => r.code === code) || { solde: 0 }).solde;

J.db = J.migrate(J.newDB());
const admin = J.createUser('Admin', 'admin', 'admin', 'admin123');
const owner = J.createUser('Patron', 'patron', 'owner', 'patron1');
const main = J.mainPoint();
const p2 = J.savePoint({ name: 'Point Marché' }, owner);
const seller = J.createUser('Vendeur Marché', 'marche', 'seller', 'vente1', { pointId: p2.id, commissionPct: 5, phone: '3700 0000' });
const cone = J.saveProduct({ name: 'Vanille', format: 'Cornet', buyPrice: 3000, wholesalePrice: 4000, retailPrice: 5000, minWholesaleQty: 24 }, owner);
const sup = J.saveSupplier({ name: 'Fournisseur' });

t('rôles : admin et propriétaire gèrent, vendeur non', () => {
  assert.ok(J.isOwner(admin) && J.isAdmin(admin));
  assert.ok(J.isOwner(owner) && !J.isAdmin(owner));
  assert.ok(!J.isOwner(seller));
  assert.throws(() => J.savePoint({ name: 'X' }, seller));
});

t('achat avec frais de transport : charge, pas dans le stock', () => {
  J.createPurchase({ supplierId: sup.id, payMode: 'cash', lines: [{ productId: cone.id, qty: 100, unitCost: 3000 }], transport: 50000, transportMode: 'credit' }, owner);
  assert.strictEqual(sol('37'), 300000, 'le stock vaut seulement le prix des glaces');
  assert.strictEqual(sol('6241'), 50000, 'transport en charge');
  assert.strictEqual(cone.avgCost, 3000, 'coût moyen non gonflé par le transport');
  assert.strictEqual(J.supplierBalance(sup.id), 50000, 'transport à crédit dû au fournisseur');
  assert.strictEqual(J.pointStock(cone, main.id), 100);
  balanced();
});

t('transfert vers un point : stock par point, aucune écriture', () => {
  const before = J.db.entries.length;
  J.transferStock(cone.id, 30, main.id, p2.id, owner);
  assert.strictEqual(J.pointStock(cone, main.id), 70);
  assert.strictEqual(J.pointStock(cone, p2.id), 30);
  assert.strictEqual(cone.stock, 100);
  assert.strictEqual(J.db.entries.length, before);
  assert.throws(() => J.transferStock(cone.id, 999, main.id, p2.id, owner), /Quantité invalide/);
});

let sale;
t('le vendeur vend depuis SON point, avec bonus offert', () => {
  J.openCash(0, seller);
  sale = J.createSale({ client: null, lines: [{ kind: 'product', refId: cone.id, qty: 10, bonus: 2 }], payMode: 'cash', paidNow: 50000, pointId: main.id }, seller);
  assert.strictEqual(sale.pointId, p2.id, 'le vendeur ne peut pas vendre pour un autre point');
  assert.strictEqual(J.pointStock(cone, p2.id), 18, '10 vendus + 2 offerts');
  assert.strictEqual(J.pointStock(cone, main.id), 70);
  assert.strictEqual(sale.total, 50000, 'le bonus ne se paie pas');
  assert.strictEqual(sale.lines[0].bonusCost, 6000);
  assert.strictEqual(sol('6234'), 6000, 'coût du bonus en charge');
  balanced();
  assert.throws(() => J.createSale({ client: null, lines: [{ kind: 'product', refId: cone.id, qty: 19 }], payMode: 'cash', paidNow: 95000 }, seller), /Stock insuffisant à Point Marché/);
});

t('caisse personnelle du vendeur', () => {
  J.openCash(0, owner);
  J.createSale({ client: null, lines: [{ kind: 'product', refId: cone.id, qty: 1 }], payMode: 'cash', paidNow: 5000 }, owner);
  assert.strictEqual(J.cashMovements(J.currentCash(seller)).expected, 50000, 'la vente du patron ne va pas dans la caisse du vendeur');
  assert.strictEqual(J.cashMovements(J.currentCash(owner)).expected, 5000);
});

t('annulation : le stock revient au bon point', () => {
  J.cancelSale(sale.id, 'Erreur', owner);
  assert.strictEqual(J.pointStock(cone, p2.id), 30);
  assert.strictEqual(sol('6234'), 0);
  balanced();
});

t('commission du vendeur (5 %) et paiement en charge', () => {
  J.createSale({ client: null, lines: [{ kind: 'product', refId: cone.id, qty: 4 }], payMode: 'cash', paidNow: 20000 }, seller);
  assert.strictEqual(J.sellerCommission(seller, null, null), 1000);
  J.addExpense({ category: 'commissions', amount: 1000, mode: 'cash', sellerId: seller.id, period: J.monthKey() }, owner);
  assert.strictEqual(J.commissionsPaid(seller, J.monthKey()), 1000);
  assert.strictEqual(sol('6412'), 1000);
  balanced();
});

t('perte et inventaire par point', () => {
  J.declareLoss(cone.id, 1, 'Fonte', '', owner, p2.id);
  assert.strictEqual(J.pointStock(cone, p2.id), 25);
  J.applyInventory({ [cone.id]: 24 }, owner, p2.id);
  assert.strictEqual(J.pointStock(cone, p2.id), 24);
  assert.strictEqual(cone.stock, J.pointStock(cone, main.id) + J.pointStock(cone, p2.id));
  balanced();
});

t('écriture de correction : administrateur seulement, équilibrée', () => {
  assert.throws(() => J.manualEntry(J.today(), 'x', [{ account: '531', debit: 100 }, { account: '7588', credit: 100 }], owner), /administrateur/);
  assert.throws(() => J.manualEntry(J.today(), 'x', [{ account: '531', debit: 100 }, { account: '7588', credit: 90 }], admin), /déséquilibrée/);
  J.manualEntry(J.today(), 'Erreur de saisie', [{ account: '531', debit: 100 }, { account: '7588', credit: 100 }], admin);
  balanced();
});

t('rapport filtré par vendeur et par point', () => {
  const r = J.salesReport(null, null, { sellerId: seller.id });
  assert.strictEqual(r.count, 1);
  assert.strictEqual(J.salesReport(null, null, { pointId: main.id }).count, 1);
});
console.log(`\n${n} tests réussis.`);
