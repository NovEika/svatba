'use strict';

/* ---------- Suroviny ----------
   name  – jak se surovina jmenuje v nákupním seznamu
   re    – vzor, hledá se v názvu bez diakritiky a malými písmeny; platí první shoda,
           proto jdou konkrétní suroviny před obecnými
   cup   – gramů v hrnku (250 ml); bez toho se počítá 1 g = 1 ml
   kind  – 'g' gramy | 'sacek' sáčky (sachet = gramů v sáčku) | 'ks' kusy (piece = gramů na kus)
   skip  – nenakupuje se (voda)
   Hodnoty jsou orientační, klidně je uprav. */
const ING = (name, re, o = {}) => ({ name, re, cup: 250, kind: 'g', ...o });
const SACEK = (sachet, o = {}) => ({ kind: 'sacek', sachet, ...o });

const INGREDIENTS = [
    ING('vanilkový cukr', /vanil\w* cukr|cukr\w* vanil/, SACEK(8, { cup: 200 })),
    ING('citrónový cukr', /citron\w* cukr|cukr\w* citron/, SACEK(8, { cup: 200 })),
    ING('vanilkový puding', /vanil\w* pudin|pudin\w* vanil/, SACEK(40)),
    ING('čokoládový puding', /cokolad\w* pudin|pudin\w* cokolad/, SACEK(40)),
    ING('smetanový puding', /smetanov\w* pudin|pudin\w* smetanov/, SACEK(40)),
    ING('puding', /pudin/, SACEK(40)),
    ING('prášek do pečiva', /pras\w* do peciv|kypric\w* pras/, SACEK(12, { cup: 200 })),
    ING('sušené droždí', /susen\w* drozdi/, SACEK(7)),
    ING('čerstvé droždí', /drozdi/, { piece: 42 }),
    ING('vanilkový extrakt', /vanil\w* (extrakt|past)|extrakt\w* z vanil|pasta z vanil/),
    ING('vanilkový lusk', /vanil\w* lusk|lusk\w* vanil/, { kind: 'ks', piece: 3 }),
    ING('moučkový cukr', /(mouck|praskov)\w* cukr|cukr\w* (mouck|praskov)/, { cup: 125 }),
    ING('třtinový cukr', /trtin\w* cukr|cukr\w* trtin/, { cup: 200 }),
    ING('cukrová poleva', /cukrov\w* polev|polev\w* cukrov/),
    ING('poleva', /polev/),
    ING('cukr krupice', /(^|\s)cukr(u|y|em)?(\s|$)|krupicov\w* cukr|krystal\w* cukr|cukr\w* krupic/, { cup: 200 }),
    ING('mandlová mouka', /mandlov\w* mouk|mouk\w* mandl/, { cup: 100 }),
    ING('celozrnná mouka', /celozrn\w* mouk|mouk\w* celozrn/, { cup: 150 }),
    ING('polohrubá mouka', /polohrub\w* mouk|mouk\w* polohrub/, { cup: 160 }),
    ING('hrubá mouka', /(^|\s)hrub\w* mouk|mouk\w* hrub/, { cup: 165 }),
    ING('hladká mouka', /hladk\w* mouk|mouk\w* hladk/, { cup: 150 }),
    ING('mouka', /(^|\s)mouk/, { cup: 150 }),
    ING('vegan margarín', /margarin|(rostlin|vegan)\w* maslo/, { cup: 230 }),
    ING('máslo', /^(?!arasid|kakaov|shea|kokosov)(\w+ )?masl[oau]( |$)/, { cup: 230 }),
    ING('Hera', /(^|\s)her[ayu](\s|$)/, { cup: 230 }),
    ING('sádlo', /sadl[oa]/, { cup: 220 }),
    ING('olej', /(^|\s)olej/, { cup: 220 }),
    ING('smetana ke šlehání 40 %', /smetan.*40 ?%|40 ?%.*(smetan|slehac)/, { cup: 240 }),
    ING('kysaná smetana', /kysan\w* smetan|smetan\w* kysan/),
    ING('smetana na vaření', /smetan\w* na vareni|vareni\w* smetan/),
    ING('smetana ke šlehání 33 %', /smetan|slehack/, { cup: 240 }),
    ING('kokosové mléko', /kokosov\w* mlek/),
    ING('mléko', /^(\w+ )?mlek[oau]( |$)/),
    ING('voda', /^(\w+ )?vod[ayu]$/, { skip: true }),
    ING('rum', /^(\w+ )?rum\w?$/, { cup: 235 }),
    ING('med', /^(\w+ )?medu?$/, { cup: 340 }),
    ING('marmeláda', /marmelad|zavarenin|dzem/, { cup: 320 }),
    ING('vlašské ořechy', /vlassk\w* (orech|orisk)|(orech|orisk)\w* vlassk/, { cup: 100 }),
    ING('lískové ořechy', /liskov\w* (orech|orisk)|(orech|orisk)\w* liskov/, { cup: 110 }),
    ING('ořechy', /orech|orisk/, { cup: 100 }),
    ING('mandle', /(^|\s)mandl(e|i|emi|ich)(\s|$)/, { cup: 110 }),
    ING('kokos', /(^|\s)kokos/, { cup: 80 }),
    ING('kakao', /(^|\s)kaka[oa](\s|$)/, { cup: 100 }),
    ING('hořká čokoláda', /hork\w* cokolad|cokolad\w* hork/, { piece: 100 }),
    ING('čokoláda', /cokolad/, { piece: 100 }),
    ING('škrob', /skrob/, { cup: 125 }),
    ING('jedlá soda', /(^|\s)sod[ayu](\s|$)/),
    ING('skořice', /skoric/, { cup: 120 }),
    ING('sůl', /^(\w+ )?(sul|soli)$/, { cup: 300 }),
    ING('vejce', /^(\w+ )?(vejce|vejci|vajec|vajicek|vajicka|vajicko)( \w)?$/, { kind: 'ks', piece: 55 }),
    ING('žloutek', /^zlout(e)?k\w*$/, { kind: 'ks', piece: 20 }),
    ING('bílek', /^bil(e)?k\w*$/, { kind: 'ks', piece: 30 }),
    // juice = ml šťávy z jednoho citrónu
    ING('citrón', /citron/, { kind: 'ks', piece: 110, juice: 45 }),
];

const strip = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

const UNIT_ALIASES = {
    g: 'g gr gram gramu gramy', dkg: 'dkg dag deka', kg: 'kg kilo kila',
    oz: 'oz ounce ounces', lb: 'lb lbs pound pounds',
    ml: 'ml', cl: 'cl', dl: 'dl deci', l: 'l litr litru litry', floz: 'floz',
    hrnek: 'hrnek hrnku hrnky hrnecek hrnecky hrnecku salek salky salku cup cups',
    lzice: 'lzice lzic lzici pl tbsp tablespoon tablespoons',
    lzicka: 'lzicka lzicky lzicek lzicku cl. kl kl. tsp teaspoon teaspoons',
    ks: 'ks kus kusy kusu',
    sacek: 'sacek sacky sacku bal bal. balicek balicky balicku',
    spetka: 'spetka spetky spetku',
};
const UNITS = new Map();
for (const [unit, words] of Object.entries(UNIT_ALIASES)) words.split(' ').forEach(w => UNITS.set(w, unit));
['pl.', 'čl', 'čl.'].forEach((w, i) => UNITS.set(w, i === 0 ? 'lzice' : 'lzicka'));
UNITS.delete('cl.'); UNITS.set('cl', 'cl'); // "cl" = centilitr, "čl" = čajová lžička

const MASS = { g: 1, dkg: 10, kg: 1000, oz: 28.35, lb: 453.6 };
const VOLUME = { ml: 1, cl: 10, dl: 100, l: 1000, floz: 29.57 };
const SPOONS = { hrnek: 250, lzice: 15, lzicka: 5 };
const FRACTIONS = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };

const findIngredient = name => {
    const s = strip(name);
    return INGREDIENTS.find(i => i.name === name) || INGREDIENTS.find(i => i.re.test(s));
};

function cleanName(raw) {
    const name = raw.replace(/\(.*?\)/g, '').replace(/[,;].*$/, '')
        .replace(/(^|\s)(změkl|rozpuštěn|studen|nastrouhan|prosát)\S*/gi, ' ')
        .replace(/\s+/g, ' ').replace(/[.\s]+$/, '').trim();
    const known = findIngredient(name);
    return known ? known.name : name.toLowerCase();
}

/* "šťáva z půlky citrónu", "kůra z 1 citronu", "citrónová kůra" -> počet citrónů */
function lemonFromText(text) {
    const s = strip(text);
    if (!/citron/.test(s) || /cukr/.test(s)) return null;
    const n = s.match(/(\d+(?:[.,]\d+)?)/);
    const amount = /pulk|polovin|(^|\s)pul(\s|$)/.test(s) ? 0.5 : /ctvrt/.test(s) ? 0.25 :
        n ? Number(n[1].replace(',', '.')) : 1;
    return { amount, unit: 'ks', name: 'citrón' };
}

/* "1 1/2", "1,5", "½", "2-3" (bere se vyšší číslo) */
function readAmount(text) {
    const num = '(?:\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d+(?:[.,]\\d+)?\\s*[½¼¾⅓⅔⅛]?|[½¼¾⅓⅔⅛])';
    const m = text.match(new RegExp(`^(${num})(?:\\s*[-–]\\s*(${num}))?\\s*`));
    if (!m) return [null, text];
    const value = (m[2] || m[1]).trim().split(/\s+|(?=[½¼¾⅓⅔⅛])/).reduce((sum, part) => {
        if (part in FRACTIONS) return sum + FRACTIONS[part];
        if (part.includes('/')) { const [a, b] = part.split('/'); return sum + a / b; }
        return sum + Number(part.replace(',', '.'));
    }, 0);
    return [value, text.slice(m[0].length)];
}

/* Řádek textu -> {amount, unit, name}; unit je g | hrnek | lzice | lzicka | ks | sacek */
function parseLine(line) {
    const text = line.trim().replace(/^[-•*▢]\s*/, '');
    if (!text || /:\s*$/.test(text)) return null; // prázdný řádek nebo nadpis skupiny ("Na posyp:")
    if (!/^[\d½¼¾⅓⅔⅛]/.test(text)) {
        const lemon = lemonFromText(text);
        if (lemon) return lemon;
    }
    let [amount, rest] = readAmount(text);
    let unit = '';
    const words = rest.split(/\s+/);
    let used = 0;
    const first = (words[0] || '').toLowerCase();
    const two = strip(first + (words[1] || '')).replace(/\./g, '');
    const lookup = w => UNITS.get(w) || (/^č/.test(w) ? undefined : UNITS.get(strip(w))) ||
        UNITS.get(w.replace(/\.$/, '')) || (/^č/.test(w) ? undefined : UNITS.get(strip(w).replace(/\.$/, '')));
    if (two === 'floz') { unit = 'floz'; used = 2; }
    else if (words.length > 1 && lookup(first)) { unit = lookup(first); used = 1; }
    // "kávová / čajová / polévková lžíce"
    else if (/^(kavov|cajov)/.test(strip(first)) && /^lzic/.test(strip(words[1] || ''))) { unit = 'lzicka'; used = 2; }
    else if (/^polevkov/.test(strip(first)) && /^lzic/.test(strip(words[1] || ''))) { unit = 'lzice'; used = 2; }
    let name = cleanName(words.slice(used).join(' '));
    if (!name) return null;
    // "2 lžíce citronové šťávy" zůstane čitelné; počítá se z ní pořád citrón
    if (name === 'citrón' && /stav/.test(strip(rest))) name = 'citronová šťáva';
    if (unit && amount === null) amount = 1; // "špetka soli", "lžíce rumu"
    if (amount === null) return { amount: null, unit: '', name };

    const known = findIngredient(name);
    if (unit in MASS) return { amount: amount * MASS[unit], unit: 'g', name };
    if (unit in VOLUME) {
        const ml = amount * VOLUME[unit];
        if (known) return { amount: ml * known.cup / 250, unit: 'g', name };
        const target = ml >= 125 ? 'hrnek' : ml >= 15 ? 'lzice' : 'lzicka';
        return { amount: ml / SPOONS[target], unit: target, name };
    }
    // "1 vanilkový cukr", "2 puding", "1 sáček vanilkového cukru" = sáčky
    if (known && known.kind === 'sacek' && (!unit || unit === 'ks' || unit === 'sacek')) {
        return { amount, unit: 'sacek', name };
    }
    if (unit === 'sacek') return { amount, unit: 'sacek', name };
    if (unit === 'spetka') return { amount: amount / 8, unit: 'lzicka', name };
    return { amount, unit: unit || 'ks', name };
}

// u každé suroviny zůstává i původní text řádku (raw), aby ho úprava receptu vrátila beze změny
const parseText = text => text.split('\n').map(line => {
    const raw = line.trim();
    if (!raw) return null;
    const parsed = parseLine(raw);
    if (parsed) return { ...parsed, raw };
    return /:\s*$/.test(raw) ? { amount: null, unit: '', name: raw, raw, heading: true } : null;
}).filter(Boolean);

const formatNumber = n => String(Math.round(n * 100) / 100).replace('.', ',');

const plural = (n, [one, few, many]) => n === 1 ? one : n >= 2 && n <= 4 ? few : many;

function formatAmount(amount, unit) {
    if (amount === null) return '';
    if (unit === 'g') return `${formatNumber(amount >= 10 ? Math.round(amount) : Math.round(amount * 10) / 10)} g`;
    const n = Math.round(amount * 100) / 100;
    const forms = {
        hrnek: ['hrnek', 'hrnky', 'hrnků', 'hrnku'],
        lzice: ['lžíce', 'lžíce', 'lžic', 'lžíce'],
        lzicka: ['lžička', 'lžičky', 'lžiček', 'lžičky'],
        sacek: ['sáček', 'sáčky', 'sáčků', 'sáčku'],
    }[unit];
    if (!forms) return `${formatNumber(n)} ${unit}`;
    const i = !Number.isInteger(n) ? 3 : n === 1 ? 0 : n >= 2 && n <= 4 ? 1 : 2;
    return `${formatNumber(n)} ${forms[i]}`;
}

const formatLine = i => i.amount === null ? i.name : `${formatAmount(i.amount, i.unit)} ${i.name}`;
const scaleIng = (i, f) => i.amount === null ? i : { ...i, amount: i.amount * f };

/* Převod na společný základ, aby šlo sčítat a odečítat:
   kind 'g' (gramy), 'sacek' (value jsou gramy, sachet = gramů v sáčku), 'ks' (kusy) */
function toBase(ing, factor = 1) {
    const known = findIngredient(ing.name);
    const name = known ? known.name : ing.name;
    if (known && known.skip) return { name, skip: true };
    let { amount, unit } = ing;
    if (amount === null && known && known.name === 'citrón') ({ amount, unit } = lemonFromText(ing.name));
    if (amount === null) return { name, unspecified: true, skip: !!(known && known.skip) };
    amount *= factor;

    const liquid = unit in VOLUME || unit in SPOONS;
    let g = null;
    if (unit in MASS) g = amount * MASS[unit];
    else if (liquid) g = amount * (unit in VOLUME ? VOLUME[unit] : SPOONS[unit]) * (known ? known.cup : 250) / 250;
    const approx = liquid && !known;

    if (!known) {
        if (g !== null) return { name, kind: 'g', value: g, approx };
        return { name, kind: unit === 'sacek' ? 'sacek' : 'ks', value: amount, sachet: 1 };
    }
    if (known.kind === 'sacek') {
        return { name, kind: 'sacek', sachet: known.sachet, value: g !== null ? g : amount * known.sachet };
    }
    if (known.kind === 'ks') {
        if (g === null) return { name, kind: 'ks', value: amount };
        return { name, kind: 'ks', value: g / (liquid && known.juice ? known.juice : known.piece) };
    }
    if (g !== null) return { name, kind: 'g', value: g, approx };
    if (unit === 'ks' && known.piece) return { name, kind: 'g', value: amount * known.piece };
    return { name, kind: unit === 'sacek' ? 'sacek' : 'ks', value: amount, sachet: 1 }; // nejde převést
}

function shoppingList(recipes, pantry) {
    const need = new Map();
    const unspecified = new Set();
    for (const r of recipes) {
        const factor = r.factor > 0 ? r.factor : 1;
        for (const ing of r.ingredients) {
            if (/:\s*$/.test(ing.name)) continue; // nadpis skupiny, ne surovina
            const b = toBase(ing, factor);
            if (b.skip) continue;
            if (b.unspecified) { unspecified.add(b.name); continue; }
            const key = `${b.name}|${b.kind}`;
            const cur = need.get(key) || { ...b, value: 0, approx: false };
            cur.value += b.value;
            cur.approx = cur.approx || !!b.approx;
            need.set(key, cur);
        }
    }
    const home = pantry.map(p => toBase(p));
    const items = [];
    const eggs = {};
    for (const item of need.values()) {
        const same = home.filter(h => h.name === item.name && !h.unspecified);
        const have = same.filter(h => h.kind === item.kind).reduce((s, h) => s + h.value, 0);
        const miss = item.value - have;
        if (miss <= 1e-6) continue;
        const count = Math.ceil(miss / (item.kind === 'sacek' ? item.sachet : 1) - 1e-6);
        if (item.kind === 'ks') eggs[item.name] = count;
        const amount = item.kind === 'g' ? `${item.approx ? 'asi ' : ''}${count} g`
            : item.kind === 'ks' ? `${count} ks`
                : `${count} ${plural(count, ['sáček', 'sáčky', 'sáčků'])}`;
        items.push({
            name: item.name,
            text: `${item.name} – ${amount}` +
                (same.some(h => h.kind !== item.kind) ? ' (doma něco máš v jiné jednotce, zkontroluj)' : ''),
        });
    }
    for (const name of unspecified) {
        if (!home.some(h => h.name === name) && !items.some(i => i.name === name) &&
            ![...need.values()].some(n => n.name === name)) {
            items.push({ name, text: `${name} – podle potřeby` });
        }
    }
    items.sort((a, b) => a.name.localeCompare(b.name, 'cs'));

    const notes = [];
    const w = eggs['vejce'] || 0, y = eggs['žloutek'] || 0, b = eggs['bílek'] || 0;
    if (y || b) {
        const spare = y > b ? `zbyde ${y - b} ${plural(y - b, ['bílek', 'bílky', 'bílků'])}`
            : b > y ? `zbyde ${b - y} ${plural(b - y, ['žloutek', 'žloutky', 'žloutků'])}` : '';
        notes.push(`🥚 Vajec celkem: ${w + Math.max(y, b)} ks. Žloutky a bílky z jednoho vejce jsou započítané společně` +
            `${spare ? ` (${spare})` : ''}.`);
    }
    return { items, notes };
}

/* ---------- Import receptu z JSON-LD (schema.org/Recipe) ---------- */
function findRecipeNode(node) {
    if (!node || typeof node !== 'object') return null;
    if ([].concat(node['@type'] || []).includes('Recipe')) return node;
    for (const child of Object.values(node)) {
        const found = findRecipeNode(child);
        if (found) return found;
    }
    return null;
}

function stepsToText(steps) {
    if (!steps) return '';
    if (typeof steps === 'string') return steps;
    if (Array.isArray(steps)) return steps.map(stepsToText).filter(Boolean).join('\n');
    return stepsToText(steps.itemListElement || steps.text);
}

/* ---------- Stránka ---------- */
if (typeof document !== 'undefined') {
    const $ = id => document.getElementById(id);
    const el = (tag, props = {}, ...children) => {
        const node = Object.assign(document.createElement(tag), props);
        node.append(...children);
        return node;
    };

    const valid = d => d && Array.isArray(d.recipes) && Array.isArray(d.pantry);
    const data = { recipes: [], pantry: [] };
    let store = null; // dodá cukrovi-firebase.js po přihlášení

    let editing = null;
    const selected = new Set();

    const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const failed = e => { console.error(e); alert('Uložení do databáze se nepovedlo.'); };
    // kind: 'recipes' | 'pantry'. Změnu na obrazovku vrátí databáze přes setData.
    const put = (kind, item) => store.put(kind, item).catch(failed);
    const drop = (kind, id) => store.remove(kind, id).catch(failed);
    const czDate = iso => iso.split('-').reverse().map(Number).join('. ');

    function resetForm() {
        editing = null;
        $('recipeForm').reset();
        $('formTitle').textContent = 'Nový recept';
        renderPreview();
    }

    function renderPreview() {
        $('preview').replaceChildren(...parseText($('rIngredients').value)
            .map(i => el('li', { textContent: formatLine(i) })));
    }

    const SCALES = [[0.5, '½×'], [1, '1×'], [1.5, '1,5×'], [2, '2×'], [3, '3×'], [4, '4×']];

    function renderRecipes() {
        const dates = [...new Set(data.recipes.map(r => r.date).filter(Boolean))].sort();
        $('dates').replaceChildren(...dates.map(date => {
            const group = data.recipes.filter(r => r.date === date);
            const box = el('input', {
                type: 'checkbox',
                checked: group.every(r => selected.has(r.id)),
                onchange: () => {
                    group.forEach(r => box.checked ? selected.add(r.id) : selected.delete(r.id));
                    render();
                },
            });
            return el('label', { className: 'date' }, box, `📅 ${czDate(date)}`);
        }));

        const sorted = [...data.recipes].sort((a, b) =>
            (a.date || '9999').localeCompare(b.date || '9999') || a.name.localeCompare(b.name, 'cs'));
        $('recipes').replaceChildren(...sorted.map(r => {
            const box = el('input', {
                type: 'checkbox', checked: selected.has(r.id),
                onchange: () => { box.checked ? selected.add(r.id) : selected.delete(r.id); render(); },
            });
            const edit = el('button', {
                type: 'button', className: 'secondary', textContent: 'Upravit',
                onclick: () => {
                    editing = r.id;
                    $('formTitle').textContent = `Úprava: ${r.name}`;
                    $('rName').value = r.name;
                    $('rDate').value = r.date || '';
                    if ($('rYield')) $('rYield').value = r.yield || '';
                    $('rIngredients').value = r.ingredients.map(i => i.raw || formatLine(i)).join('\n');
                    $('rSteps').value = r.steps;
                    renderPreview();
                    $('formTitle').scrollIntoView({ behavior: 'smooth' });
                },
            });
            const remove = el('button', {
                type: 'button', className: 'secondary', textContent: 'Smazat',
                onclick: () => {
                    if (!confirm(`Opravdu smazat recept „${r.name}“?`)) return;
                    selected.delete(r.id);
                    if (editing === r.id) resetForm();
                    drop('recipes', r.id);
                },
            });
            const factor = r.factor > 0 ? r.factor : 1;
            const setFactor = f => put('recipes', { ...r, factor: f });
            const yieldInput = el('input', {
                type: 'number', min: 1, step: 1, inputMode: 'numeric', value: r.yield || '', placeholder: '–',
                ariaLabel: `Kusů z receptu: ${r.name}`,
                onchange: () => put('recipes', { ...r, yield: Math.round(Number(yieldInput.value)) || null, factor: 1 }),
            });
            const yieldRow = el('label', { className: 'scale' }, 'Kusů z receptu ', yieldInput, ' ks');
            let scale;
            if (r.yield > 0) {
                // počet kusů je zadaný: stačí napsat, kolik jich chceme
                const input = el('input', {
                    type: 'number', min: 1, step: 1, inputMode: 'numeric', value: Math.round(r.yield * factor),
                    ariaLabel: `Kolik kusů chci upéct: ${r.name}`,
                    onchange: () => {
                        const v = Number(input.value);
                        if (v > 0) setFactor(v / r.yield); else input.value = Math.round(r.yield * factor);
                    },
                });
                scale = el('label', { className: 'scale' }, 'Chci upéct ', input, ` ks (recept dává ${r.yield} ks)`);
            } else {
                scale = el('div', { className: 'scale' }, 'Množství: ', ...SCALES.map(([f, label]) =>
                    el('button', {
                        type: 'button', className: 'chip' + (f === factor ? ' on' : ''), textContent: label,
                        onclick: () => setFactor(f),
                    })));
            }
            const info = [r.date ? czDate(r.date) : 'bez data'];
            if (r.yield > 0) info.push(`${Math.round(r.yield * factor)} ks`);
            else if (factor !== 1) info.push(`×${formatNumber(factor)}`);
            return el('div', { className: 'recipe' },
                el('label', {}, box, el('strong', { textContent: r.name }), ` · ${info.join(' · ')}`),
                yieldRow,
                scale,
                el('details', {},
                    el('summary', { textContent: `Suroviny${factor !== 1 ? ` (×${formatNumber(factor)})` : ''} a postup` }),
                    el('ul', {}, ...r.ingredients.map(i => el('li', { textContent: formatLine(scaleIng(i, factor)) }))),
                    el('pre', { textContent: r.steps })),
                el('div', { className: 'row' }, edit, remove));
        }));
        if (!data.recipes.length) $('recipes').textContent = 'Zatím žádný recept.';
    }

    function renderPantry() {
        $('pantry').replaceChildren(...data.pantry.map(p => {
            const input = el('input', {
                value: formatLine(p), ariaLabel: `Zásoba: ${p.name}`,
                onchange: () => {
                    const parsed = parseLine(input.value);
                    if (parsed) put('pantry', { ...parsed, id: p.id });
                    else renderPantry();
                },
            });
            const remove = el('button', {
                type: 'button', className: 'secondary', textContent: '✕', ariaLabel: `Smazat ${p.name}`,
                onclick: () => drop('pantry', p.id),
            });
            return el('li', {}, input, remove);
        }));
    }

    function renderShopping() {
        const chosen = data.recipes.filter(r => selected.has(r.id));
        if (!chosen.length) { $('shopping').textContent = 'Nejdřív zaškrtni recept nebo datum.'; return; }
        const { items, notes } = shoppingList(chosen, data.pantry);
        const parts = [];
        const pieces = chosen.reduce((sum, r) => sum + (r.yield > 0 ? r.yield * (r.factor > 0 ? r.factor : 1) : 0), 0);
        if (pieces) {
            const missing = chosen.some(r => !(r.yield > 0));
            parts.push(el('p', {
                className: 'hint', textContent:
                    `Vybrané recepty dají zhruba ${Math.round(pieces)} ks cukroví${missing ? ' (bez receptů, kde není zadaný počet kusů)' : ''}.`
            }));
        }
        if (items.length) {
            parts.push(el('ul', { className: 'list' }, ...items.map(item => {
                const text = el('span', { textContent: item.text });
                const box = el('input', { type: 'checkbox', onchange: () => text.classList.toggle('bought', box.checked) });
                return el('li', {}, el('label', {}, box, text));
            })));
        } else {
            parts.push(el('p', { textContent: 'Všechno máš doma 🎉' }));
        }
        notes.forEach(n => parts.push(el('p', { className: 'hint', textContent: n })));
        $('shopping').replaceChildren(...parts);
    }

    function render() { renderRecipes(); renderPantry(); renderShopping(); }

    $('rIngredients').addEventListener('input', renderPreview);
    $('cancelEdit').addEventListener('click', resetForm);

    $('recipeForm').addEventListener('submit', e => {
        e.preventDefault();
        const ingredients = parseText($('rIngredients').value);
        if (!ingredients.length) { alert('Přidej aspoň jednu surovinu.'); return; }
        const old = data.recipes.find(r => r.id === editing);
        // starší cukrovi.html políčko nemá, pak se počet kusů nemění
        const yieldN = $('rYield') ? Math.round(Number($('rYield').value)) || null : old ? old.yield || null : null;
        const recipe = {
            id: editing || newId(),
            name: $('rName').value.trim(),
            date: $('rDate').value || null,
            yield: yieldN,
            // násobek zůstane, jen když se nezměnil počet kusů, který recept dává
            factor: old && old.yield === yieldN && old.factor > 0 ? old.factor : 1,
            ingredients,
            steps: $('rSteps').value.trim(),
        };
        put('recipes', recipe);
        resetForm();
    });

    $('pantryForm').addEventListener('submit', e => {
        e.preventDefault();
        const item = parseLine($('pantryInput').value);
        if (item) put('pantry', { ...item, id: newId() });
        e.target.reset();
    });

    // Statická stránka nemůže číst cizí weby přímo (CORS), proto veřejná proxy.
    const PROXIES = [
        u => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`,
        u => `https://api.codetabs.com/v1/proxy/?quest=${encodeURIComponent(u)}`,
    ];
    const plain = html => new DOMParser().parseFromString(String(html), 'text/html').body.textContent.trim();

    async function fetchRecipe(url) {
        for (const proxy of PROXIES) {
            try {
                const response = await fetch(proxy(url), { signal: AbortSignal.timeout(15000) });
                if (!response.ok) continue;
                const page = new DOMParser().parseFromString(await response.text(), 'text/html');
                for (const script of page.querySelectorAll('script[type="application/ld+json"]')) {
                    try {
                        const recipe = findRecipeNode(JSON.parse(script.textContent));
                        if (recipe) return recipe;
                    } catch (e) { /* poškozený blok, zkusíme další */ }
                }
            } catch (e) { console.warn(e); }
        }
        return null;
    }

    $('importUrl').addEventListener('click', async () => {
        const url = $('url').value.trim();
        if (!/^https?:\/\//.test(url)) { $('importStatus').textContent = 'Vlož celou adresu včetně https://'; return; }
        $('importUrl').disabled = true;
        $('importStatus').textContent = 'Načítám…';
        const recipe = await fetchRecipe(url);
        $('importUrl').disabled = false;
        if (!recipe) {
            $('importStatus').textContent = 'Z téhle stránky to nešlo. Zkopíruj suroviny a postup ručně do polí níže.';
            return;
        }
        resetForm();
        $('rName').value = plain(recipe.name || '');
        $('rIngredients').value = [].concat(recipe.recipeIngredient || [])
            .map(line => parseLine(plain(line))).filter(Boolean).map(formatLine).join('\n');
        $('rSteps').value = plain(stepsToText(recipe.recipeInstructions));
        renderPreview();
        $('importStatus').textContent = 'Načteno. Zkontroluj suroviny a ulož.';
    });

    $('copyList').addEventListener('click', async () => {
        const text = [...document.querySelectorAll('#shopping li')]
            .filter(li => !li.querySelector('input').checked)
            .map(li => li.textContent).join('\n');
        if (!text) return;
        try { await navigator.clipboard.writeText(text); alert('Zkopírováno.'); }
        catch (e) { prompt('Zkopíruj ručně:', text); }
    });

    $('exportData').addEventListener('click', () => {
        const link = el('a', {
            href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })),
            download: 'cukrovi-zaloha.json',
        });
        link.click();
        URL.revokeObjectURL(link.href);
    });

    $('importData').addEventListener('change', async e => {
        const file = e.target.files[0];
        if (!file) return;
        try {
            const loaded = JSON.parse(await file.text());
            if (!valid(loaded)) throw new Error('špatný formát');
            if (confirm('Přidat zálohu do sdílené databáze? Stejné položky se přepíšou.')) {
                loaded.recipes.forEach(r => put('recipes', { ...r, id: r.id || newId() }));
                loaded.pantry.forEach(p => put('pantry', { ...p, id: p.id || newId() }));
            }
        } catch (err) { alert('Soubor se nepodařilo načíst.'); }
        e.target.value = '';
    });

    window.cukrovi = {
        connect(newStore) { store = newStore; },
        setData(kind, items) {
            data[kind] = items;
            render();
        },
        clear() {
            store = null;
            data.recipes = [];
            data.pantry = [];
            selected.clear();
            resetForm();
            render();
        },
    };

    render();
}

if (typeof module !== 'undefined') {
    module.exports = { parseLine, parseText, formatLine, shoppingList, toBase, findIngredient, findRecipeNode, stepsToText };
}