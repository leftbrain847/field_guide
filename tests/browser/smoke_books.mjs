// Books view: the Topics/Books switch, a book gathered from topics, shared cards, links both ways, Listen.
// Run: PWMOD=/path/to/node_modules/playwright node tests/browser/smoke_books.mjs "$PWD/web/mastery_field_guide.html" [shot-dir]
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PWMOD);
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const p = await b.newPage({ viewport: { width: 390, height: 860 } });
const errs = []; p.on('pageerror', e => errs.push(e.message));
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) process.exitCode = 1; };
const shot = n => process.argv[3] ? p.screenshot({ path: process.argv[3] + '/' + n + '.png' }) : null;
await p.goto('file://' + process.argv[2]); await p.waitForTimeout(300);
await shot('topics');
await p.click('.cat[data-key="venture"]'); await p.click('.tab[data-id="bookshelf"]');
check((await p.textContent('.tab[data-id="bookshelf"]')) === 'Running a company', 'the shelf topic is named for its subject');
await p.click('#lensBooks'); await p.waitForTimeout(100);
check(await p.isHidden('#cats') && await p.isHidden('#tabs') && await p.isVisible('#bookPick'), 'Books shows one picker in place of the tiles');
const n = await p.evaluate(() => SHELF.length); check(await p.locator('#bookPick option').count() === n && n >= 14, n + ' books listed');
await p.selectOption('#bookPick', 'book_output'); await p.waitForTimeout(100);
check(await p.locator('#list details.concept').count() === 3, 'High Output Management gathers its three concepts');
await p.click('#list details.concept summary'); await shot('book');
check((await p.textContent('#list details.concept[open] .origin')).includes('Running a company'), 'a gathered concept names its topic');
await p.click('#list details.concept[open] .origin button'); await p.waitForTimeout(150);
check(await p.evaluate(() => ui.topic === 'bookshelf' && !catsEl.hidden), 'its link opens it in the topic');
check((await p.textContent('#list details.concept[open] .origin')).includes('High Output Management'), 'and the topic links back to the book');
await p.click('#list details.concept[open] .origin button');
check(await p.evaluate(() => ui.topic === 'book_output'), 'back in the book');
// one answer counts in both places
await p.click('#modeStudy'); await p.waitForTimeout(200); await p.click('#showBtn'); await p.click('#grades [data-g="3"]');
check(await p.evaluate(() => Object.keys(srs.bookshelf.cards).length === 1 && !srs.book_output), "a card answered in a book is saved under its topic");
check((await p.textContent('#stLearned')) === '1', 'and counted in the book');
await p.click('#readMore'); check(await p.evaluate(() => ui.topic === 'book_output' && ui.mode === 'read'), 'Read the full entry stays in the book');
for (const s of ['topic', 'category', 'all']) { await p.click('#modeStudy'); await p.selectOption('#scope', s); }
check(await p.evaluate(() => { ui.scope = 'category'; const d = deckCards(); ui.scope = 'topic'; return d.length === new Set(d).size && d.length > 20; }), 'All books: shared cards appear once');
await p.click('#modeListen'); await p.waitForTimeout(150);
check(await p.locator('#lTree .ltopic').count() === n, 'Listen lists every book');
await p.click('#lNone'); await p.locator('#lTree .ltopic[open] > summary input').first().click(); await p.waitForTimeout(100);
check(await p.evaluate(() => lq.length === 3 && lq.every(it => it.tid === 'bookshelf' && recFor(it))), "the book's concepts play from the topic's recording");
await shot('listen');
check(await p.evaluate(() => SHELF.every(k => k.concepts.every((c, i) => { const h = c.ref || { tid: k.id, ci: i }; return !!Listen.recSpan(REC, h.tid, h.ci); }))), 'every concept in every book has a recording');
await p.click('#lensTopics'); await p.waitForTimeout(100);
check(await p.evaluate(() => ui.topic === 'bookshelf'), 'Topics goes back to where you were');
await p.click('#modeNext'); await p.click('#lensBooks'); check(await p.evaluate(() => ui.mode === 'read' && ui.category === 'books'), 'the switch leaves Next');
check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nothing scrolls sideways');
await p.reload(); await p.waitForTimeout(300); check(await p.evaluate(() => ui.category === 'books'), 'a book opens again after a reload');
check(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
await b.close();
