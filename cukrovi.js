'use strict';


/*[název, vzor (bez diakritiky), gramů na hrnek 250ml, gramů na sáček]*/

const INGREDIENTS = [
    ['vanilkový cukr', /^(vanilkov\w* cukr\w*|cukr\w* vanilkov\w*)$/, 200, 8],
    ['moučkový cukr', /^((mouckov|praskov)\w* cukr\w*|cukr\w* (mouck\w*|praskov\w*))$/, 125],
    ['třtinový cukr', /^(trtinov\w* cukr\w*|cukr\w* trtinov\w*)$/, 200],
    ['cukr krupice', /^(cukr|cukru|(krupicov|krystalov)\w* cukr\w*|cukr\w* (krupice|krystal\w*))$/, 200],
    ['hladká mouka', /^(hladk\w* mouk\w*|mouk\w* hladk\w*)$/, 150],
    ['polohrubá mouka', /^(polohrub\w* mouk\w*|mouk\w* polohrub\w*)$/, 160],
    ['hrubá mouka', /^(hrub\w* mouk\w*|mouk\w* hrub\w*)$/, 165],
    ['máslo', /^(masl[oa]|masla nebo hery)$/, 230],
    ['Hera', /^her[ayu]$/, 230],
    ['sádlo', /^sadl[oa]$/, 220],
    ['vlašské ořechy', /^((mlet\w* )?(vlassk\w* )?(orech\w*|orisk\w*)( vlassk\w*)?)$/, 100],
    ['lískové ořechy', /^(liskov\w* (orech\w*|orisk\w*))$/, 110],
    ['mandle', /^mandl\w*$/, 110],
    ['kokos', /^(kokos\w?|strouhan\w* kokos\w*)$/, 80],
    ['kakao', /^kaka[oa]$/, 100],
    ['škrob', /^((kukuricn|bramborov)\w* )?skrob\w*$/, 125],
    ['mléko', /^mlek[oa]$/, 250],
    ['voda', /^vod[ayu]$/, 250],
    ['olej', /^olej\w*$/, 230],
    ['smetana', /^smetan\w*( ke slehani)?$/, 250],
    ['rum', /^rum\w?$/, 235],
    ['med', /^med[u]?$/, 340],
    ['marmeláda', /^((rybizov|merunkov)\w* )?(marmelad|zavarenin|dzem)\w*$/, 320],
    ['prášek do pečiva', /^(kypric\w* )?pras(ek|ku|ky) do peciva$/, 200, 12],
    ['jedlá soda', /^(jedl\w* )?sod[ayu]$/, 250],
    ['skořice', /^(mlet\w* )?skoric\w*$/, 120],
    ['sůl', /^(sul|soli)$/, 300],
    ['vejce', /^(vejce|vejci|vajec|vajicek|vajicka|vajicko)$/],
    ['žloutek', /^zloutk?\w*$/],
    ['bílek', /^bilk?\w*$/],
];

const strip = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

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

const findIngredient = name => INGREDIENTS.find(i => i[0] === name) || INGREDIENTS.find(i => i[1].test(strip(name)));

function cleanName(raw) {
    const name = raw.replace(/\(.*?\)/g, '').replace(/[,;].*$/, '').replace(/(^|\s)(změkl|rozpuštěn|studen|nastrouhan|prosát)\S*/gi, ' ')
        .replace(/\s+/g, ' ').replace(/[.\s]+$/, '').trim();
    const known = findIngredient(name);
    return known ? known[0] : name.toLowerCase();
}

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

function parseLine(line) {
    let text = line.trim().replace(/^[-•*▢]\s*/, '');
    if (!text) return null;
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
    const name = cleanName(words.slice(used).join(' '));
    if (!name) return null;
    if (unit && amount === null) amount = 1; // "špetka soli", "lžíce rumu"
    if (amount === null) return { amount: null, unit: '', name };

    const known = findIngredient(name);
    if (unit in MASS) return { amount: amount * MASS[unit], unit: 'g', name };
    if (unit in VOLUME) {
        const ml = amount * VOLUME[unit];
        if (known && known[2]) return { amount: ml * known[2] / 250, unit: 'g', name };
        const target = ml >= 125 ? 'hrnek' : ml >= 15 ? 'lzice' : 'lzicka';
        return { amount: ml / SPOONS[target], unit: target, name };
    }
    if (unit === 'sacek') {
        return known && known[3] ? { amount: amount * known[3], unit: 'g', name } : { amount, unit: 'ks', name };
    }
    if (unit === 'spetka') return { amount: amount / 8, unit: 'lzicka', name };
    // "1 vanilkový cukr" = 1 sáček
    if (!unit && known && known[3]) return { amount: amount * known[3], unit: 'g', name };
    return { amount, unit: unit || 'ks', name };
}

const parseText = text => text.split('\n').map(parseLine).filter(Boolean);

const formatNumber = n => String(Math.round(n * 100) / 100).replace('.', ',');

function formatAmount(amount, unit) {
    if (amount === null) return '';
    const n = Math.round(amount * 100) / 100;
    const forms = {
        hrnek: ['hrnek', 'hrnky', 'hrnků', 'hrnku'],
        lzice: ['lžíce', 'lžíce', 'lžic', 'lžíce'],
        lzicka: ['lžička', 'lžičky', 'lžiček', 'lžičky'],
    }[unit];
    if (!forms) return `${formatNumber(n)} ${unit}`;
    const i = !Number.isInteger(n) ? 3 : n === 1 ? 0 : n >= 2 && n <= 4 ? 1 : 2;
    return `${formatNumber(n)} ${forms[i]}`;
}

const formatLine = i => i.amount === null ? i.name : `${formatAmount(i.amount, i.unit)} ${i.name}`;

/* Převod na společný základ, aby šlo sčítat a odečítat */
function toBase({ amount, unit, name }) {
    if (unit in SPOONS) {
        const ml = amount * SPOONS[unit];
        const known = findIngredient(name);
        return known && known[2] ? { name, kind: 'g', value: ml * known[2] / 250 } : { name, kind: 'ml', value: ml };
    }
    return { name, kind: unit, value: amount };
}

function formatBase(kind, value) {
    if (kind === 'g') return `${Math.ceil(value - 1e-6)} g`;
    if (kind === 'ks') return `${Math.ceil(value - 1e-6)} ks`;
    const unit = value >= 125 ? 'hrnek' : value >= 15 ? 'lzice' : 'lzicka';
    return formatAmount(value / SPOONS[unit], unit);
}

function shoppingList(recipes, pantry) {
    const need = new Map();
    const unspecified = new Set();
    for (const ing of recipes.flatMap(r => r.ingredients)) {
        if (ing.amount === null) { unspecified.add(ing.name); continue; }
        const b = toBase(ing);
        const key = `${b.name}|${b.kind}`;
        if (!need.has(key)) need.set(key, { ...b, value: 0 });
        need.get(key).value += b.value;
    }
    const home = pantry.map(p => p.amount === null ? { name: p.name, kind: '', value: 0 } : toBase(p));
    const items = [];
    for (const item of need.values()) {
        const same = home.filter(h => h.name === item.name);
        const have = same.filter(h => h.kind === item.kind).reduce((s, h) => s + h.value, 0);
        const missing = item.value - have;
        if (missing <= 1e-6) continue;
        const other = same.some(h => h.kind !== item.kind);
        items.push({
            name: item.name,
            text: `${item.name} – ${formatBase(item.kind, missing)}` +
                (other ? ' (doma něco máš v jiné jednotce, zkontroluj)' : ''),
        });
    }
    for (const name of unspecified) {
        if (!home.some(h => h.name === name) && !items.some(i => i.name === name)) {
            items.push({ name, text: `${name} – podle potřeby` });
        }
    }
    return items.sort((a, b) => a.name.localeCompare(b.name, 'cs'));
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
                    $('rIngredients').value = r.ingredients.map(formatLine).join('\n');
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
            return el('div', { className: 'recipe' },
                el('label', {}, box, el('strong', { textContent: r.name }),
                    r.date ? ` · ${czDate(r.date)}` : ' · bez data'),
                el('details', {}, el('summary', { textContent: 'Suroviny a postup' }),
                    el('ul', {}, ...r.ingredients.map(i => el('li', { textContent: formatLine(i) }))),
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
        const items = shoppingList(chosen, data.pantry);
        if (!items.length) { $('shopping').textContent = 'Všechno máš doma 🎉'; return; }
        $('shopping').replaceChildren(el('ul', { className: 'list' }, ...items.map(item => {
            const text = el('span', { textContent: item.text });
            const box = el('input', { type: 'checkbox', onchange: () => text.classList.toggle('bought', box.checked) });
            return el('li', {}, el('label', {}, box, text));
        })));
    }

    function render() { renderRecipes(); renderPantry(); renderShopping(); }

    $('rIngredients').addEventListener('input', renderPreview);
    $('cancelEdit').addEventListener('click', resetForm);

    $('recipeForm').addEventListener('submit', e => {
        e.preventDefault();
        const ingredients = parseText($('rIngredients').value);
        if (!ingredients.length) { alert('Přidej aspoň jednu surovinu.'); return; }
        const recipe = {
            id: editing || newId(),
            name: $('rName').value.trim(),
            date: $('rDate').value || null,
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
    module.exports = { parseLine, parseText, formatLine, shoppingList, findRecipeNode, stepsToText };
}
