// Luke MacVicar
// luke_macvicar@student.uml.edu

function initMultiplicationScript() {
	var rangeForm = document.getElementById('form');
	var result = document.getElementById('result');

	if (!rangeForm) {
		return;
	}

		var submitBtn = document.getElementById('submitBtn');
		var MAX_INPUT_ABS = 1e6;
		var MAX_CELL_ABS = 1e12;
		var MAX_CELLS = 20000;

		function setInputError(inputEl, message) {
			var errEl = document.getElementById('err-' + inputEl.id);
			if (message) {
				inputEl.classList.add('invalid');
				inputEl.setAttribute('aria-invalid', 'true');
				if (errEl) errEl.textContent = message;
			} else {
				inputEl.classList.remove('invalid');
				inputEl.setAttribute('aria-invalid', 'false');
				if (errEl) errEl.textContent = '';
			}
		}

		function validateValueRaw(raw) {
			var trimmed = (raw + '').trim();
			if (trimmed === '') return { valid: false, msg: 'This field is required.' };
			var n = parseFloat(trimmed);
			if (!isFinite(n)) return { valid: false, msg: 'Please enter a valid finite number.' };
			if (Math.abs(n) > MAX_INPUT_ABS) return { valid: false, msg: 'Number too large (max ' + MAX_INPUT_ABS + ').' };
			var isInt = (typeof Number.isInteger === 'function') ? Number.isInteger(n) : (Math.floor(n) === n);
			if (!isInt) return { valid: false, msg: 'Please enter an integer value.' };
			return { valid: true, value: n };
		}

		function validateInput(name, showError, showOnlyIfEmpty) {
			if (typeof showError === 'undefined') showError = true;
			if (typeof showOnlyIfEmpty === 'undefined') showOnlyIfEmpty = false;
			var inputEl = rangeForm[name];
			var raw = (inputEl.value || '') + '';
			var trimmed = raw.trim();
			var res = validateValueRaw(raw);
			if (!res.valid) {
				if (showError) {
					if (showOnlyIfEmpty) {
						if (trimmed === '') setInputError(inputEl, res.msg);
						else setInputError(inputEl, null);
					} else {
						setInputError(inputEl, res.msg);
					}
				}
				return false;
			}
			setInputError(inputEl, null);
			return true;
		}

		function validateAll() {
			var keys = ['n1','n2','n3','n4'];
			var allValid = keys.every(function (k) { return validateInput(k, false); });
			if (submitBtn) submitBtn.disabled = !allValid;
			return allValid;
		}

		['n1','n2','n3','n4'].forEach(function (k) {
			var el = rangeForm[k];
			if (!el) return;
			el.addEventListener('input', function () {
				validateInput(k, false);
				validateAll();
			});
		});

	if (submitBtn) submitBtn.disabled = true;
		rangeForm.addEventListener('submit', function (e) {
			e.preventDefault();
			var keys = ['n1','n2','n3','n4'];
			for (var i = 0; i < keys.length; i++) {
				var inputEl = rangeForm[keys[i]];
				var raw = (inputEl.value || '') + '';
				var trimmed = raw.trim();

				if (trimmed === '') {
					setInputError(inputEl, 'This field is required.');
					inputEl.focus();
					result.textContent = 'Please fill the required fields.';
					result.style.color = '#a33';
					return;
				}

				var vres = validateValueRaw(raw);
				if (!vres.valid) {
					setInputError(inputEl, null);
					inputEl.focus();
					result.textContent = vres.msg;
					result.style.color = '#a33';
					return;
				}
			}

			var minCol = parseInt(rangeForm.n1.value, 10);
			var maxCol = parseInt(rangeForm.n2.value, 10);
			var minRow = parseInt(rangeForm.n3.value, 10);
			var maxRow = parseInt(rangeForm.n4.value, 10);

			if (minCol > maxCol) {
				setInputError(rangeForm.n1, 'Minimum must be <= Maximum');
				setInputError(rangeForm.n2, 'Maximum must be >= Minimum');
				rangeForm.n1.focus();
				result.textContent = 'Column range invalid: minimum > maximum.';
				result.style.color = '#a33';
				return;
			}
			if (minRow > maxRow) {
				setInputError(rangeForm.n3, 'Minimum must be <= Maximum');
				setInputError(rangeForm.n4, 'Maximum must be >= Minimum');
				rangeForm.n3.focus();
				result.textContent = 'Row range invalid: minimum > maximum.';
				result.style.color = '#a33';
				return;
			}

			var cols = [];
			for (var c = minCol; c <= maxCol; c++) cols.push(c);
			var rows = [];
			for (var r = minRow; r <= maxRow; r++) rows.push(r);

			var totalCells = cols.length * rows.length;
			if (totalCells > MAX_CELLS) {
				result.textContent = 'Requested table is too large (' + totalCells + ' cells). Try smaller ranges (e.g. -50..50 allowed).' ;
				result.style.color = '#a33';
				return;
			}

			for (var i = 0; i < rows.length; i++) {
				for (var j = 0; j < cols.length; j++) {
					var prod = rows[i] * cols[j];
					if (!isFinite(prod) || Math.abs(prod) > MAX_CELL_ABS) {
						result.style.color = '#a33';
						result.textContent = 'Result too large to display safely. Try smaller ranges.';
						return;
					}
				}
			}

			result.style.color = '#222';
			result.textContent = '';
			renderMultiplicationTableRange(rows, cols);
		});

	function renderMultiplicationTableRange(rows, cols) {
		var container = document.getElementById('multiplicationTable');
		if (!container) return;
		container.innerHTML = '';

		var table = document.createElement('table');
		table.className = 'mult-table';

		var thead = document.createElement('thead');
		var headRow = document.createElement('tr');
		var empty = document.createElement('th');
		empty.textContent = '';
		headRow.appendChild(empty);
		cols.forEach(function (v) {
			var th = document.createElement('th');
			th.textContent = v;
			headRow.appendChild(th);
		});
		thead.appendChild(headRow);
		table.appendChild(thead);

		var tbody = document.createElement('tbody');
		rows.forEach(function (rowVal) {
			var tr = document.createElement('tr');
			var rowHeader = document.createElement('th');
			rowHeader.textContent = rowVal;
			tr.appendChild(rowHeader);
			cols.forEach(function (colVal) {
				var td = document.createElement('td');
				var prod = rowVal * colVal;
				td.textContent = (typeof prod === 'number') ? prod.toLocaleString() : prod;
				tr.appendChild(td);
			});
			tbody.appendChild(tr);
		});
		table.appendChild(tbody);

		container.appendChild(table);
	}
}

if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', initMultiplicationScript);
} else {
	initMultiplicationScript();
}
