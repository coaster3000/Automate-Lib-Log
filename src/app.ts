import {
	TYPE_LABELS,
	parseLogText,
	type LogEntry,
	type LogType,
} from './parser.js';

const DEFAULT_PORT = 8080;

type GroupMode = 'none' | 'repeat' | 'fiber' | 'type';
type SourceMode = 'main' | 'backup';

interface ViewerState {
	entries: LogEntry[];
	activeTypes: Set<LogType>;
	search: string;
	maxLevel: number;
	fiber: string;
	groupBy: GroupMode;
	wrap: boolean;
	isLoading: boolean;
	port: number;
	logType: SourceMode;
	flowId: string;
	fileName: string;
}

const state: ViewerState = {
	entries: [],
	activeTypes: new Set<LogType>(['D', 'I', 'W', 'F', 'U']),
	search: '',
	maxLevel: 99,
	fiber: '',
	groupBy: 'none',
	wrap: true,
	isLoading: false,
	port: DEFAULT_PORT,
	logType: 'main',
	flowId: '',
	fileName: '',
};

const elContainer = document.getElementById('logContainer') as HTMLElement;
const elCountBadge = document.getElementById('countBadge') as HTMLElement;
const elFiberSelect = document.getElementById(
	'fiberSelect'
) as HTMLSelectElement;
const elStatus = document.getElementById('statusBanner') as HTMLElement;
const elModeBadge = document.getElementById('modeBadge') as HTMLElement;
const elBackupBar = document.getElementById('backupBar') as HTMLElement;
const elBackupInput = document.getElementById(
	'backupFileInput'
) as HTMLInputElement;
const elLevelSelect = document.getElementById(
	'levelSelect'
) as HTMLSelectElement;
const elDocTitle = document.getElementById('docTitle') as HTMLElement;

function setStatus(msg: string | null): void {
	if (!msg) {
		elStatus.style.display = 'none';
		return;
	}
	elStatus.textContent = msg;
	elStatus.style.display = 'block';
}

function escapeHtml(str: string): string {
	return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function highlightText(text: string, query: string): string {
	const safe = escapeHtml(text);
	if (!query) return safe;
	const escapedQ = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	return safe.replace(new RegExp(`(${escapedQ})`, 'gi'), '<mark>$1</mark>');
}

function loadRawLog(rawText: string): void {
	state.entries = parseLogText(rawText);

	const counts: Record<LogType, number> = { D: 0, I: 0, W: 0, F: 0, U: 0 };
	const fibers = new Set<string>();

	state.entries.forEach((e) => {
		counts[e.type]++;
		if (e.fiber) fibers.add(e.fiber);
	});

	document.querySelectorAll<HTMLElement>('#typePills .pill').forEach((pill) => {
		const t = pill.dataset.type as LogType | undefined;
		const cntEl = pill.querySelector('.cnt');
		if (t && cntEl) {
			cntEl.textContent = String(counts[t] ?? 0);
		}
	});

	const prevFiber = elFiberSelect.value;
	elFiberSelect.innerHTML = '<option value="">Fiber: All</option>';
	Array.from(fibers)
		.sort()
		.forEach((f) => {
			const opt = document.createElement('option');
			opt.value = f;
			opt.textContent = `Fiber: ${f}`;
			elFiberSelect.appendChild(opt);
		});
	if (fibers.has(prevFiber)) elFiberSelect.value = prevFiber;

	render();
}

function createLogCard(e: LogEntry, repeats: LogEntry[] = []): HTMLDivElement {
	const q = state.search.trim();
	const card = document.createElement('div');
	card.className = 'log-entry';
	card.dataset.type = e.type;

	const meta = document.createElement('div');
	meta.className = 'log-meta';

	const badge = document.createElement('span');
	badge.className = `type-badge type-${e.type}`;
	badge.textContent = TYPE_LABELS[e.type];
	meta.appendChild(badge);

	if (e.timestamp) {
		const ts = document.createElement('span');
		ts.textContent = e.timestamp;
		meta.appendChild(ts);
	}

	const lvl = document.createElement('span');
	lvl.className = 'meta-chip';
	lvl.textContent = e.levelStr;
	lvl.title = 'Filter ≤ this level';
	lvl.onclick = () => {
		elLevelSelect.value = String(e.level);
		if (elLevelSelect.value !== String(e.level)) {
			const opt = document.createElement('option');
			opt.value = String(e.level);
			opt.textContent = `Level: ≤ ${e.levelStr}`;
			elLevelSelect.appendChild(opt);
			elLevelSelect.value = String(e.level);
		}
		state.maxLevel = e.level;
		render();
	};
	meta.appendChild(lvl);

	if (e.fiber) {
		const fb = document.createElement('span');
		fb.className = 'meta-chip';
		fb.textContent = e.block ? `${e.fiber}@${e.block}` : e.fiber;
		fb.title = 'Tap to toggle filter by this fiber';
		fb.onclick = () => {
			elFiberSelect.value = state.fiber === e.fiber ? '' : e.fiber;
			state.fiber = elFiberSelect.value;
			render();
		};
		meta.appendChild(fb);
	}

	let childrenBox: HTMLDivElement | null = null;
	if (repeats.length > 0) {
		const repBtn = document.createElement('span');
		repBtn.className = 'repeat-badge';
		repBtn.textContent = `×${repeats.length + 1}`;
		repBtn.title = 'Tap to inspect repeated occurrences';
		repBtn.onclick = () => {
			if (childrenBox) childrenBox.classList.toggle('open');
		};
		meta.appendChild(repBtn);
	}

	card.appendChild(meta);

	if (e.message) {
		const msgDiv = document.createElement('div');
		msgDiv.className = 'log-msg';
		if (!state.wrap) msgDiv.style.whiteSpace = 'pre';
		msgDiv.innerHTML = highlightText(e.message, q);
		card.appendChild(msgDiv);
	}

	if (e.jsonPretty) {
		const pre = document.createElement('pre');
		pre.className = 'json-block';
		pre.innerHTML = highlightText(e.jsonPretty, q);
		card.appendChild(pre);
	}

	if (repeats.length > 0) {
		childrenBox = document.createElement('div');
		childrenBox.className = 'repeat-children';
		[e, ...repeats].forEach((item, idx) => {
			const line = document.createElement('div');
			const loc = item.fiber
				? `${item.fiber}${item.block ? '@' + item.block : ''}`
				: 'no-meta';
			line.textContent = `#${idx + 1} • ${item.timestamp || 'no-time'} • ${loc}`;
			childrenBox!.appendChild(line);
		});
		card.appendChild(childrenBox);
	}

	return card;
}

function render(): void {
	const q = state.search.trim().toLowerCase();
	const filtered = state.entries.filter((e) => {
		if (!state.activeTypes.has(e.type)) return false;
		if (e.level > state.maxLevel) return false;
		if (state.fiber && e.fiber !== state.fiber) return false;
		if (q && !e.searchBlob.includes(q)) return false;
		return true;
	});

	elCountBadge.textContent = `${filtered.length} / ${state.entries.length}`;

	if (state.isLoading) {
		elContainer.innerHTML = `<div class="empty-state">Fetching log from localhost...</div>`;
		return;
	}

	if (state.entries.length === 0) {
		elContainer.innerHTML = `
      <div class="empty-state">
        <div>No log entries loaded.</div>
        <button class="primary" id="btnRetry">Retry Request</button>
      </div>`;
		document
			.getElementById('btnRetry')
			?.addEventListener('click', fetchFromLocalhost);
		return;
	}

	if (filtered.length === 0) {
		elContainer.innerHTML = `<div class="empty-state">No log entries match your current filters.</div>`;
		return;
	}

	const frag = document.createDocumentFragment();

	if (state.groupBy === 'none') {
		filtered.forEach((e) => frag.appendChild(createLogCard(e)));
	} else if (state.groupBy === 'repeat') {
		let i = 0;
		while (i < filtered.length) {
			const base = filtered[i];
			const repeats: LogEntry[] = [];
			while (
				i + 1 < filtered.length &&
				filtered[i + 1].signature === base.signature
			) {
				repeats.push(filtered[i + 1]);
				i++;
			}
			frag.appendChild(createLogCard(base, repeats));
			i++;
		}
	} else if (state.groupBy === 'fiber' || state.groupBy === 'type') {
		const groups = new Map<string, LogEntry[]>();
		const order: LogType[] =
			state.groupBy === 'type' ? ['F', 'W', 'I', 'D', 'U'] : [];

		order.forEach((k) => groups.set(k, []));

		filtered.forEach((e) => {
			const key =
				state.groupBy === 'fiber'
					? e.fiber
						? `Fiber ${e.fiber}`
						: 'No Fiber (Hidden Meta)'
					: e.type;
			if (!groups.has(key)) groups.set(key, []);
			groups.get(key)!.push(e);
		});

		groups.forEach((items, key) => {
			if (items.length === 0) return;
			const box = document.createElement('div');
			box.className = 'group-box';

			const hdr = document.createElement('div');
			hdr.className = 'group-header';
			hdr.onclick = () => box.classList.toggle('collapsed');

			const title = document.createElement('div');
			title.className = 'group-title';

			const chev = document.createElement('span');
			chev.className = 'group-chevron';
			chev.textContent = '▼';
			title.appendChild(chev);

			if (state.groupBy === 'type') {
				const badge = document.createElement('span');
				badge.className = `type-badge type-${key}`;
				badge.textContent = TYPE_LABELS[key as LogType] || key;
				title.appendChild(badge);
			} else {
				const lbl = document.createElement('span');
				lbl.textContent = key;
				title.appendChild(lbl);
			}

			const failCnt = items.filter((x) => x.type === 'F').length;
			const warnCnt = items.filter((x) => x.type === 'W').length;
			if (state.groupBy === 'fiber' && (failCnt || warnCnt)) {
				const summary = document.createElement('span');
				summary.style.fontSize = '11px';
				summary.style.color = failCnt ? '#fca5a5' : '#fcd34d';
				summary.textContent = [
					failCnt ? `${failCnt} fail` : '',
					warnCnt ? `${warnCnt} warn` : '',
				]
					.filter(Boolean)
					.join(', ');
				title.appendChild(summary);
			}

			const cnt = document.createElement('span');
			cnt.className = 'badge-count';
			cnt.textContent = String(items.length);

			hdr.appendChild(title);
			hdr.appendChild(cnt);

			const body = document.createElement('div');
			body.className = 'group-body';
			items.forEach((item) => body.appendChild(createLogCard(item)));

			box.appendChild(hdr);
			box.appendChild(body);
			frag.appendChild(box);
		});
	}

	elContainer.innerHTML = '';
	elContainer.appendChild(frag);
}

function sanitizeSegment(raw: string): string {
	return String(raw || '')
		.trim()
		.replace(/^.*[\\/]/, '')
		.replace(/\.\./g, '');
}

function parseInitParams(): void {
	const params = new URLSearchParams(
		window.location.search || window.location.hash.replace(/^#/, '?')
	);
	state.port = parseInt(params.get('port') || '', 10) || DEFAULT_PORT;

	const rawType = (
		params.get('type') ||
		params.get('logType') ||
		'main'
	).toLowerCase();
	state.logType = rawType === 'backup' ? 'backup' : 'main';

	state.flowId = sanitizeSegment(
		params.get('flow') || params.get('flowId') || ''
	);
	state.fileName = sanitizeSegment(
		params.get('file') || params.get('fileName') || ''
	);
}

function updateHeaderForMode(): void {
	if (state.logType === 'backup') {
		elModeBadge.textContent = 'BACKUP';
		elModeBadge.className = 'mode-pill mode-backup';
		elBackupBar.style.display = 'flex';
		elBackupInput.value = state.fileName;
		elDocTitle.textContent = state.flowId
			? `Flow #${state.flowId}${state.fileName ? ` • ${state.fileName}` : ''}`
			: state.fileName || 'Backup Log';
	} else {
		elModeBadge.textContent = 'MAIN';
		elModeBadge.className = 'mode-pill mode-main';
		elBackupBar.style.display = 'none';
		elDocTitle.textContent = state.flowId
			? `Flow #${state.flowId}`
			: 'Main Log';
	}
}

async function fetchFromLocalhost(): Promise<void> {
	updateHeaderForMode();

	if (!state.flowId) {
		setStatus('Missing flow ID parameter (e.g. ?type=main&flow=395).');
		render();
		return;
	}

	if (state.logType === 'backup' && !state.fileName) {
		setStatus('Enter a backup filename above (e.g. flow-395.log).');
		render();
		return;
	}

	const basePath = `http://localhost:${state.port}/logs/${encodeURIComponent(state.logType)}/${encodeURIComponent(state.flowId)}`;
	const url =
		state.logType === 'backup'
			? `${basePath}/${encodeURIComponent(state.fileName)}`
			: basePath;

	state.isLoading = true;
	setStatus(null);
	render();

	try {
		const res = await fetch(url, {
			method: 'GET',
			cache: 'no-store',
		});

		if (!res.ok) {
			throw new Error(`HTTP ${res.status} ${res.statusText}`);
		}

		const text = await res.text();
		state.isLoading = false;
		loadRawLog(text);
	} catch (err) {
		state.isLoading = false;
		const message = err instanceof Error ? err.message : String(err);
		setStatus(`Request failed (${url}): ${message}`);
		render();
	}
}

// Event Listeners
document.querySelectorAll<HTMLElement>('#typePills .pill').forEach((pill) => {
	pill.addEventListener('click', () => {
		const t = pill.dataset.type as LogType | undefined;
		if (!t) return;
		if (state.activeTypes.has(t)) {
			state.activeTypes.delete(t);
			pill.classList.remove('active');
		} else {
			state.activeTypes.add(t);
			pill.classList.add('active');
		}
		render();
	});
});

(document.getElementById('searchInput') as HTMLInputElement).addEventListener(
	'input',
	(e) => {
		state.search = (e.target as HTMLInputElement).value;
		render();
	}
);

(document.getElementById('groupSelect') as HTMLSelectElement).addEventListener(
	'change',
	(e) => {
		state.groupBy = (e.target as HTMLSelectElement).value as GroupMode;
		render();
	}
);

elLevelSelect.addEventListener('change', (e) => {
	state.maxLevel = parseInt((e.target as HTMLSelectElement).value, 10);
	render();
});

elFiberSelect.addEventListener('change', (e) => {
	state.fiber = (e.target as HTMLSelectElement).value;
	render();
});

(document.getElementById('btnWrap') as HTMLButtonElement).addEventListener(
	'click',
	(e) => {
		state.wrap = !state.wrap;
		(e.target as HTMLButtonElement).textContent = state.wrap
			? 'Wrap'
			: 'No Wrap';
		render();
	}
);

(document.getElementById('btnReload') as HTMLButtonElement).addEventListener(
	'click',
	fetchFromLocalhost
);

(
	document.getElementById('btnLoadBackup') as HTMLButtonElement
).addEventListener('click', () => {
	const val = sanitizeSegment(elBackupInput.value);
	if (val) {
		state.fileName = val;
		elBackupInput.value = val;
		fetchFromLocalhost();
	}
});

elBackupInput.addEventListener('keydown', (e) => {
	if (e.key === 'Enter') {
		document.getElementById('btnLoadBackup')?.click();
	}
});

(document.getElementById('btnClose') as HTMLButtonElement).addEventListener(
	'click',
	() => {
		window.location.href = 'https://automate.local/close?action=done';
	}
);

parseInitParams();
fetchFromLocalhost();
