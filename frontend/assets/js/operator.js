/**
 * Operator Logic for Cotação Online Atacadão - Operate Mode & Multi-Page PDF
 */

$(document).ready(function () {
	let quotationItems = JSON.parse(sessionStorage.getItem("quotation")) || [];
	let currentSearchResults = [];
	let activeResultIndex = -1;
	let searchTimeout;

	function escapeHtml(value) {
		if (value === null || value === undefined) return "";
		return String(value)
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;")
			.replace(/'/g, "&#39;");
	}

	function formatCurrency(value) {
		const num = Number(value) || 0;
		return num.toLocaleString("pt-BR", {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		});
	}

	function parseStatsDate(res) {
		const raw = res && (res.last_update_iso || (res.last_update && res.last_update !== "Nunca" ? res.last_update.replace(" ", "T") : null));
		if (!raw) return null;
		const parsed = new Date(raw);
		return Number.isNaN(parsed.getTime()) ? null : parsed;
	}

	function loadCatalogStats() {
		const $badge = $("#catalog-freshness-badge");
		const $icon = $("#freshness-icon");
		const $title = $("#freshness-title");
		const $meta = $("#freshness-meta");
		const $refreshBtn = $("#refresh-stats-btn");

		$refreshBtn.addClass("is-spinning").prop("disabled", true);
		$badge
			.removeClass("freshness-ok freshness-stale freshness-error")
			.addClass("freshness-loading");
		$title.text("Verificando catálogo...");
		$meta.text("Consultando última atualização");

		$.get("../../api/catalog/stats/")
			.done(function (res) {
				if (!res || typeof res.total === "undefined") {
					setFreshnessError("Resposta inválida do catálogo");
					return;
				}

				const total = Number(res.total) || 0;
				const parsedDate = parseStatsDate(res);
				const formattedDate = parsedDate
					? parsedDate.toLocaleDateString("pt-BR", {
							day: "2-digit",
							month: "2-digit",
							year: "numeric",
						}) +
					  " " +
					  parsedDate.toLocaleTimeString("pt-BR", {
							hour: "2-digit",
							minute: "2-digit",
						})
					: "Nunca atualizado";

				$badge.removeClass("freshness-loading freshness-ok freshness-stale freshness-error");

				const itemLabel = total === 1 ? "item" : "itens";
				if (total === 0) {
					$badge.addClass("freshness-error");
					$icon.attr("name", "alert-circle");
					$title.text("Catálogo vazio");
					$meta.text("Solicite a importação do CSV no Painel Admin");
				} else if (res.is_today === true) {
					$badge.addClass("freshness-ok");
					$icon.attr("name", "checkmark-circle");
					$title.text("Catálogo atualizado hoje");
					$meta.text(`${formattedDate} · ${total.toLocaleString("pt-BR")} ${itemLabel}`);
				} else {
					$badge.addClass("freshness-stale");
					$icon.attr("name", "warning");
					$title.text("Catálogo de data anterior");
					$meta.text(`Última carga: ${formattedDate} · ${total.toLocaleString("pt-BR")} ${itemLabel}`);
				}
			})
			.fail(function () {
				setFreshnessError("Não foi possível consultar a última atualização");
			})
			.always(function () {
				$refreshBtn.removeClass("is-spinning").prop("disabled", false);
			});
	}

	function setFreshnessError(reason) {
		$("#catalog-freshness-badge")
			.removeClass("freshness-loading freshness-ok freshness-stale")
			.addClass("freshness-error");
		$("#freshness-icon").attr("name", "cloud-offline-outline");
		$("#freshness-title").text("Status indisponível");
		$("#freshness-meta").text(reason);
	}

	$("#refresh-stats-btn").on("click", function () {
		loadCatalogStats();
	});

	loadCatalogStats();
	renderQuotation();

	// --- Search Logic with Debounce & Keyboard Navigation ---
	$("#add-item-form").on("submit", function (e) {
		e.preventDefault();
	});

	$("#product-search").on("input", function () {
		clearTimeout(searchTimeout);
		const query = $(this).val().trim();

		if (query.length < 2) {
			hideSearchResults();
			return;
		}

		$("#status-text").text("Buscando produtos...");

		searchTimeout = setTimeout(() => {
			$.get(`../../api/catalog/?search=${encodeURIComponent(query)}`)
				.done(function (products) {
					const list = Array.isArray(products) ? products : [];
					renderSearchResults(list);
					$("#status-text").text(
						list.length > 0
							? `${list.length} ${list.length === 1 ? "produto encontrado" : "produtos encontrados"}.`
							: "Nenhum produto encontrado.",
					);
				})
				.fail(function () {
					hideSearchResults();
					$("#status-text").text("Erro ao consultar catálogo.");
				});
		}, 350);
	});

	$("#product-search").on("keydown", function (e) {
		const $results = $("#search-results");
		const isVisible = $results.is(":visible") && currentSearchResults.length > 0;

		if (e.key === "Escape") {
			hideSearchResults();
			return;
		}

		if (!isVisible) {
			if (e.key === "Enter") {
				e.preventDefault();
			}
			return;
		}

		if (e.key === "ArrowDown") {
			e.preventDefault();
			activeResultIndex = (activeResultIndex + 1) % currentSearchResults.length;
			highlightSearchOption();
		} else if (e.key === "ArrowUp") {
			e.preventDefault();
			activeResultIndex =
				activeResultIndex <= 0
					? currentSearchResults.length - 1
					: activeResultIndex - 1;
			highlightSearchOption();
		} else if (e.key === "Enter") {
			e.preventDefault();
			const targetIndex = activeResultIndex >= 0 ? activeResultIndex : 0;
			if (currentSearchResults[targetIndex]) {
				addItem(currentSearchResults[targetIndex]);
			}
		}
	});

	function highlightSearchOption() {
		const $options = $("#search-results .search-item[data-index]");
		$options.removeClass("is-active").attr("aria-selected", "false");
		if (activeResultIndex >= 0 && activeResultIndex < $options.length) {
			const $active = $options.eq(activeResultIndex);
			$active.addClass("is-active").attr("aria-selected", "true");
			$("#product-search").attr("aria-activedescendant", $active.attr("id") || "");
			$active[0].scrollIntoView({ block: "nearest" });
		} else {
			$("#product-search").removeAttr("aria-activedescendant");
		}
	}

	function hideSearchResults() {
		currentSearchResults = [];
		activeResultIndex = -1;
		$("#search-results").hide().empty();
		$("#product-search")
			.attr("aria-expanded", "false")
			.removeAttr("aria-activedescendant");
	}

	function renderSearchResults(products) {
		const $results = $("#search-results");
		$results.empty();
		currentSearchResults = products;
		activeResultIndex = products.length > 0 ? 0 : -1;

		if (products.length === 0) {
			$results.append(
				'<div class="search-item text-muted" role="option" aria-selected="false">Nenhum produto encontrado para essa busca.</div>',
			);
			$("#product-search").attr("aria-expanded", "false");
		} else {
			products.forEach((p, idx) => {
				const optionId = `search-option-${idx}`;
				const safeMerc = escapeHtml(p.merc);
				const safeDig = escapeHtml(p.digito);
				const safeDesc = escapeHtml(p.descricao);
				const safeEmb = escapeHtml(p.embalagem || "");
				const formattedPrice = formatCurrency(parseFloat(p.preco_venda));

				const $item = $(`
					<div id="${optionId}" class="search-item d-flex justify-content-between align-items-center" role="option" aria-selected="false" data-index="${idx}">
						<div class="me-3">
							<div class="fw-bold tabular-nums">${safeMerc}-${safeDig} <span class="search-item-meta fw-normal ms-1">${safeEmb}</span></div>
							<div class="small text-uppercase">${safeDesc}</div>
						</div>
						<div class="search-item-price tabular-nums">
							R$ ${formattedPrice}
						</div>
					</div>
				`);
				$item.on("click", () => addItem(p));
				$results.append($item);
			});
			$("#product-search").attr("aria-expanded", "true");
			highlightSearchOption();
		}
		$results.show();
	}

	// --- Quotation Management ---
	function addItem(product) {
		hideSearchResults();
		$("#product-search").val("").focus();

		const qtyToAdd = Math.max(1, parseInt($("#quick-qty").val(), 10) || 1);

		const existing = quotationItems.find(
			(item) => String(item.merc) === String(product.merc) && String(item.digito) === String(product.digito),
		);

		if (existing) {
			existing.quantity += qtyToAdd;
		} else {
			quotationItems.push({
				merc: product.merc,
				digito: product.digito,
				descricao: product.descricao,
				embalagem: product.embalagem || "",
				price: parseFloat(product.preco_venda) || 0,
				quantity: qtyToAdd,
			});
		}

		$("#status-text").text(`Adicionado: ${product.descricao}`);
		saveAndRender();
		$("#quick-qty").val(1);
	}

	window.updateQuantity = function (merc, digito, newQty) {
		const item = quotationItems.find(
			(i) => String(i.merc) === String(merc) && String(i.digito) === String(digito),
		);
		if (item) {
			item.quantity = Math.max(0, parseInt(newQty, 10) || 0);
			saveAndRender();
		}
	};

	window.updatePrice = function (merc, digito, newPrice) {
		const item = quotationItems.find(
			(i) => String(i.merc) === String(merc) && String(i.digito) === String(digito),
		);
		if (item) {
			const normalized = newPrice.toString().replace(/\./g, "").replace(",", ".");
			const parsed = parseFloat(normalized);
			item.price = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
			saveAndRender();
		}
	};

	window.removeItem = function (merc, digito) {
		const item = quotationItems.find(
			(i) => String(i.merc) === String(merc) && String(i.digito) === String(digito),
		);
		if (item) {
			quotationItems = quotationItems.filter(
				(i) => !(String(i.merc) === String(merc) && String(i.digito) === String(digito)),
			);
			$("#status-text").text(`Removido: ${item.descricao}`);
			saveAndRender();
		}
	};

	$("#quotation-body").on("change", ".qty-input-cell", function () {
		const merc = $(this).data("merc");
		const digito = $(this).data("digito");
		window.updateQuantity(merc, digito, $(this).val());
	});

	$("#quotation-body").on("change", ".price-input", function () {
		const merc = $(this).data("merc");
		const digito = $(this).data("digito");
		window.updatePrice(merc, digito, $(this).val());
	});

	$("#quotation-body").on("click", ".btn-remove-item", function () {
		const merc = $(this).data("merc");
		const digito = $(this).data("digito");
		window.removeItem(merc, digito);
	});

	$("#clear-quotation").on("click", function () {
		if (quotationItems.length === 0) {
			$("#status-text").text("A cotação já está vazia.");
			return;
		}

		Swal.fire({
			icon: "question",
			title: "Limpar cotação atual?",
			text: `Todos os ${quotationItems.length} itens adicionados serão removidos.`,
			showCancelButton: true,
			confirmButtonText: "Sim, limpar tudo",
			cancelButtonText: "Cancelar",
			confirmButtonColor: "#dc3545",
			cancelButtonColor: "#64748b",
		}).then((result) => {
			if (result.isConfirmed) {
				quotationItems = [];
				$("#status-text").text("Cotação limpa.");
				saveAndRender();
				$("#product-search").focus();
			}
		});
	});

	function saveAndRender() {
		sessionStorage.setItem("quotation", JSON.stringify(quotationItems));
		renderQuotation();
	}

	function renderQuotation() {
		const $body = $("#quotation-body");
		$body.empty();

		let totalGeral = 0;
		let totalUnidades = 0;

		quotationItems.forEach((item) => {
			const rowTotal = item.price * item.quantity;
			totalGeral += rowTotal;
			totalUnidades += item.quantity;

			const safeMerc = escapeHtml(item.merc);
			const safeDig = escapeHtml(item.digito);
			const safeDesc = escapeHtml(item.descricao);
			const safeEmb = escapeHtml(item.embalagem);

			$body.append(`
				<tr class="${item.quantity > 0 ? "row-highlight" : ""}">
					<td class="fw-bold tabular-nums">${safeMerc}</td>
					<td class="tabular-nums">${safeDig}</td>
					<td class="text-uppercase small fw-medium">${safeDesc}</td>
					<td class="text-center small text-muted">${safeEmb}</td>
					<td>
						<input type="number" min="0"
							   name="qty_${safeMerc}_${safeDig}"
							   class="form-control form-control-sm text-center qty-input-cell tabular-nums"
							   value="${item.quantity}"
							   data-merc="${safeMerc}"
							   data-digito="${safeDig}"
							   aria-label="Quantidade para ${safeDesc}">
					</td>
					<td class="text-end">
						<div class="d-inline-flex align-items-center justify-content-end">
							<span class="me-1 text-muted small" aria-hidden="true">R$</span>
							<input type="text"
								   name="price_${safeMerc}_${safeDig}"
								   class="price-input tabular-nums"
								   value="${formatCurrency(item.price)}"
								   data-merc="${safeMerc}"
								   data-digito="${safeDig}"
								   aria-label="Preço unitário para ${safeDesc}">
						</div>
					</td>
					<td class="text-end fw-black tabular-nums">R$ ${formatCurrency(rowTotal)}</td>
					<td class="text-center"><span class="font-barcode">*${safeMerc}${safeDig}*</span></td>
					<td class="text-center">
						<button type="button" class="btn btn-sm btn-link text-danger p-1 btn-remove-item"
								data-merc="${safeMerc}"
								data-digito="${safeDig}"
								aria-label="Remover ${safeDesc}"
								title="Remover item">
							<ion-icon name="trash-outline" style="font-size: 1.2rem;"></ion-icon>
						</button>
					</td>
				</tr>
			`);
		});

		$("#total-row").text(`R$ ${formatCurrency(totalGeral)}`);
		$("#items-count").text(quotationItems.length);
		$("#units-count").text(totalUnidades);

		if (quotationItems.length === 0) {
			$("#empty-quotation-banner").removeClass("d-none");
			$("#status-text").text("Aguardando inserção de itens.");
		} else {
			$("#empty-quotation-banner").addClass("d-none");
		}
	}

	// Hide search results when clicking outside
	$(document).on("click", function (e) {
		if (!$(e.target).closest("#product-search, #search-results").length) {
			hideSearchResults();
		}
	});

	// --- Multi-Page PDF Export ---
	const PDF_PAGE_WIDTH_PX = 850;
	const PDF_PAGE_HEIGHT_PX = 1202; // A4 aspect ratio (850 * 297 / 210)
	const PDF_PAD_TOP_PX = 32;
	const PDF_PAD_BOTTOM_PX = 32;
	const PDF_SAFETY_MARGIN_PX = 20;
	const PDF_USABLE_HEIGHT_PX = PDF_PAGE_HEIGHT_PX - PDF_PAD_TOP_PX - PDF_PAD_BOTTOM_PX - PDF_SAFETY_MARGIN_PX;

	function buildPage1HeaderHtml(meta) {
		return `
			<div style="margin-bottom: 18px;">
				<div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid #27ae60; padding-bottom: 14px; margin-bottom: 16px;">
					<div style="display: flex; align-items: center; gap: 14px;">
						<div style="font-size: 3rem; font-weight: 900; color: #db7612; line-height: 1;">A</div>
						<div style="display: flex; flex-direction: column;">
							<span style="font-size: 1.85rem; font-weight: 900; color: #006d37; line-height: 1; letter-spacing: -0.8px;">ATACADÃO</span>
							<span style="font-size: 0.85rem; font-weight: 700; color: #db7612; text-transform: uppercase; letter-spacing: 1.8px;">Cotações Online</span>
						</div>
					</div>
					<div style="text-align: right;">
						<div style="margin: 0; font-weight: 900; color: #1e293b; font-size: 1.45rem; letter-spacing: -0.01em;">FATURAMENTO</div>
						<div style="margin: 2px 0 0 0; color: #64748b; font-size: 0.78rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em;">DOCUMENTO DE COTAÇÃO INTERNA</div>
					</div>
				</div>
				<div style="display: grid; grid-template-columns: 1.5fr 1fr; gap: 14px;">
					<div style="background: #f8fafc; padding: 12px 14px; border-radius: 8px; border: 1px solid #e2e8f0;">
						<div style="font-size: 0.65rem; font-weight: 800; color: #006d37; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">Cliente / Razão Social</div>
						<div style="font-size: 1rem; font-weight: 700; color: #2c3e50; text-transform: uppercase; word-break: break-word;">${escapeHtml(meta.client)}</div>
					</div>
					<div style="background: #f8fafc; padding: 12px 14px; border-radius: 8px; border: 1px solid #e2e8f0; display: flex; justify-content: space-between; gap: 12px;">
						<div>
							<div style="font-size: 0.65rem; font-weight: 800; color: #006d37; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">Emissão</div>
							<div style="font-size: 0.88rem; font-weight: 700; font-variant-numeric: tabular-nums;">${escapeHtml(meta.date)} ${escapeHtml(meta.time)}</div>
						</div>
						<div style="text-align: right;">
							<div style="font-size: 0.65rem; font-weight: 800; color: #006d37; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">Resumo</div>
							<div style="font-size: 0.88rem; font-weight: 700; font-variant-numeric: tabular-nums;">${meta.itemsCount} itens · ${meta.unitsCount} un.</div>
						</div>
					</div>
				</div>
			</div>
		`;
	}

	function buildContinuationBarHtml(meta, pageNum, totalPages) {
		return `
			<div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-bottom: 2px solid #27ae60; border-radius: 6px; margin-bottom: 14px;">
				<div style="font-size: 0.78rem; font-weight: 700; color: #2c3e50;">
					<span style="color: #006d37; font-weight: 900;">ATACADÃO COTAÇÕES</span>
					<span style="color: #94a3b8; margin: 0 6px;">·</span>
					<span>Continuação — Cliente: ${escapeHtml(meta.client)}</span>
				</div>
				<div style="font-size: 0.75rem; font-weight: 700; color: #475569; font-variant-numeric: tabular-nums;">
					Página ${pageNum} de ${totalPages}
				</div>
			</div>
		`;
	}

	function buildTableHeadHtml() {
		return `
			<thead>
				<tr style="background: #2c3e50; color: #ffffff;">
					<th style="padding: 9px 8px; text-align: left; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; width: 64px;">MERC</th>
					<th style="padding: 9px 4px; text-align: center; font-size: 11px; font-weight: 700; text-transform: uppercase; width: 34px;">DIG</th>
					<th style="padding: 9px 8px; text-align: left; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em;">DESCRIÇÃO DO PRODUTO</th>
					<th style="padding: 9px 6px; text-align: center; font-size: 11px; font-weight: 700; text-transform: uppercase; width: 68px;">UNID</th>
					<th style="padding: 9px 6px; text-align: center; font-size: 11px; font-weight: 700; text-transform: uppercase; width: 48px;">QTD</th>
					<th style="padding: 9px 8px; text-align: right; font-size: 11px; font-weight: 700; text-transform: uppercase; width: 88px;">PREÇO UNIT.</th>
					<th style="padding: 9px 8px; text-align: right; font-size: 11px; font-weight: 700; text-transform: uppercase; width: 92px;">SUBTOTAL</th>
					<th style="padding: 9px 8px; text-align: center; font-size: 11px; font-weight: 700; text-transform: uppercase; width: 150px;">CÓD. BARRAS</th>
				</tr>
			</thead>
		`;
	}

	function buildItemRowHtml(item) {
		const rowTotal = item.price * item.quantity;
		const safeMerc = escapeHtml(item.merc);
		const safeDig = escapeHtml(item.digito);
		const safeDesc = escapeHtml(item.descricao);
		const safeEmb = escapeHtml(item.embalagem);

		return `
			<tr style="font-size: 11px; border-bottom: 1px solid #e2e8f0;">
				<td style="padding: 7px 8px; font-weight: 700; font-variant-numeric: tabular-nums; vertical-align: middle;">${safeMerc}</td>
				<td style="padding: 7px 4px; text-align: center; font-variant-numeric: tabular-nums; vertical-align: middle;">${safeDig}</td>
				<td style="padding: 7px 8px; text-transform: uppercase; font-weight: 500; line-height: 1.3; vertical-align: middle; word-break: break-word;">${safeDesc}</td>
				<td style="padding: 7px 6px; text-align: center; color: #475569; vertical-align: middle;">${safeEmb}</td>
				<td style="padding: 7px 6px; text-align: center; font-weight: 700; font-variant-numeric: tabular-nums; vertical-align: middle;">${item.quantity}</td>
				<td style="padding: 7px 8px; text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; vertical-align: middle;">R$ ${formatCurrency(item.price)}</td>
				<td style="padding: 7px 8px; text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; vertical-align: middle;">R$ ${formatCurrency(rowTotal)}</td>
				<td style="padding: 4px 6px; text-align: center; vertical-align: middle;">
					<span style="font-family: 'Libre Barcode 39', cursive; font-size: 32px; line-height: 1.45; white-space: nowrap; display: inline-block; color: #0f172a;">*${safeMerc}${safeDig}*</span>
				</td>
			</tr>
		`;
	}

	function buildTotalRowHtml(totalGeral, itemsCount, unitsCount) {
		return `
			<tfoot>
				<tr style="background: #f1f5f9;">
					<td colspan="6" style="padding: 14px 10px; text-align: right; font-weight: 800; font-size: 13px; color: #2c3e50; text-transform: uppercase;">
						TOTAL GERAL DO PEDIDO (${itemsCount} ${itemsCount === 1 ? "item" : "itens"} · ${unitsCount} un.):
					</td>
					<td colspan="2" style="padding: 14px 12px; text-align: right; font-weight: 900; font-size: 15px; color: #006d37; background: #fef08a; font-variant-numeric: tabular-nums; white-space: nowrap;">
						R$ ${formatCurrency(totalGeral)}
					</td>
				</tr>
			</tfoot>
		`;
	}

	function buildObservationsHtml() {
		return `
			<div style="margin-top: 18px; border-top: 1px dashed #cbd5e1; padding-top: 14px;">
				<div style="margin: 0 0 4px 0; font-size: 13px; font-weight: 800; color: #006d37; text-transform: uppercase; letter-spacing: 0.04em;">
					Observações Importantes
				</div>
				<p style="margin: 0; font-size: 11.5px; color: #64748b; line-height: 1.45;">
					Esta cotação tem validade para o dia de emissão. Os preços e a disponibilidade de estoque podem sofrer alterações sem aviso prévio. Documento gerado eletronicamente pelo <strong>Cotação Online - Atacadão</strong>.
				</p>
			</div>
		`;
	}

	function buildPageFooterHtml(pageNum, totalPages, meta) {
		return `
			<div style="border-top: 1px solid #e2e8f0; padding-top: 8px; display: flex; justify-content: space-between; align-items: center; font-size: 10.5px; color: #64748b; font-variant-numeric: tabular-nums;">
				<span>Cotação Online Atacadão · Emitido em ${escapeHtml(meta.date)} às ${escapeHtml(meta.time)}</span>
				<span style="font-weight: 700; color: #2c3e50;">Página ${pageNum} de ${totalPages}</span>
			</div>
		`;
	}

	async function generateMultiPagePdf() {
		if (quotationItems.length === 0) {
			Swal.fire(
				"Cotação Vazia",
				"Adicione pelo menos um item para gerar o faturamento.",
				"warning",
			);
			return;
		}

		const $btn = $("#generate-pdf");
		const $btnLabel = $("#generate-pdf-label");
		const originalLabel = $btnLabel.text();
		$btn.prop("disabled", true);
		$btnLabel.text("PREPARANDO PDF...");
		$("#status-text").text("Preparando paginação do PDF...");

		const now = new Date();
		let totalGeral = 0;
		let unitsCount = 0;
		quotationItems.forEach((item) => {
			totalGeral += item.price * item.quantity;
			unitsCount += item.quantity;
		});

		const meta = {
			client: ($("#client-name-input").val() || "").trim() || "CLIENTE NÃO INFORMADO",
			date: now.toLocaleDateString("pt-BR"),
			time: now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
			itemsCount: quotationItems.length,
			unitsCount,
		};

		const stagingHost = document.createElement("div");
		stagingHost.id = "pdf-staging-host";
		stagingHost.style.cssText = [
			`position: fixed`,
			`left: -10000px`,
			`top: 0`,
			`width: ${PDF_PAGE_WIDTH_PX}px`,
			`background: #ffffff`,
			`color: #2c3e50`,
			`font-family: 'Inter', sans-serif`,
			`z-index: -1`,
			`pointer-events: none`,
		].join(";");
		document.body.appendChild(stagingHost);

		try {
			if (document.fonts && document.fonts.ready) {
				await document.fonts.ready;
			}

			// Measure real DOM heights inside exact printable width (850 - 72 = 778px)
			const measureWrapper = document.createElement("div");
			measureWrapper.style.cssText = `width: ${PDF_PAGE_WIDTH_PX}px; padding: 32px 36px; box-sizing: border-box; background: #ffffff;`;
			measureWrapper.innerHTML = `
				<div id="m-header-p1">${buildPage1HeaderHtml(meta)}</div>
				<div id="m-cont-bar">${buildContinuationBarHtml(meta, 2, 2)}</div>
				<table style="width: 100%; border-collapse: collapse; table-layout: fixed;">
					<thead id="m-thead-wrap">${buildTableHeadHtml().replace(/^<thead>|<\/thead>$/g, "")}</thead>
					<tbody id="m-tbody">${quotationItems.map(buildItemRowHtml).join("")}</tbody>
					${buildTotalRowHtml(totalGeral, meta.itemsCount, meta.unitsCount)}
				</table>
				<div id="m-obs">${buildObservationsHtml()}</div>
				<div id="m-page-footer">${buildPageFooterHtml(1, 2, meta)}</div>
			`;
			stagingHost.appendChild(measureWrapper);

			const headerP1Height = measureWrapper.querySelector("#m-header-p1").offsetHeight + 18;
			const contBarHeight = measureWrapper.querySelector("#m-cont-bar").offsetHeight + 14;
			const theadHeight = measureWrapper.querySelector("#m-thead-wrap").offsetHeight;
			const tfootHeight = measureWrapper.querySelector("tfoot").offsetHeight;
			const obsHeight = measureWrapper.querySelector("#m-obs").offsetHeight + 18;
			const pageFooterHeight = measureWrapper.querySelector("#m-page-footer").offsetHeight + 12;

			const rowElements = Array.from(measureWrapper.querySelectorAll("#m-tbody tr"));
			const rowHeights = rowElements.map((tr) => tr.offsetHeight);

			const plan = window.PdfPaginator.paginatePdfItems({
				rowHeights,
				firstPageAvailableHeight: PDF_USABLE_HEIGHT_PX - headerP1Height - theadHeight,
				continuationAvailableHeight: PDF_USABLE_HEIGHT_PX - contBarHeight - theadHeight,
				footerBlockHeight: tfootHeight + obsHeight,
				pageFooterHeight,
			});

			const { jsPDF } = window.jspdf;
			const pdf = new jsPDF({
				orientation: "p",
				unit: "mm",
				format: "a4",
				compress: true,
			});
			const pdfWidth = pdf.internal.pageSize.getWidth();
			const pdfHeight = pdf.internal.pageSize.getHeight();

			for (let idx = 0; idx < plan.length; idx += 1) {
				const page = plan[idx];
				$btnLabel.text(`GERANDO PÁGINA ${page.pageNumber} DE ${page.totalPages}...`);
				$("#status-text").text(`Gerando página ${page.pageNumber} de ${page.totalPages}...`);

				stagingHost.innerHTML = "";
				const pageEl = document.createElement("div");
				pageEl.style.cssText = [
					`width: ${PDF_PAGE_WIDTH_PX}px`,
					`height: ${PDF_PAGE_HEIGHT_PX}px`,
					`padding: ${PDF_PAD_TOP_PX}px 36px ${PDF_PAD_BOTTOM_PX}px 36px`,
					`box-sizing: border-box`,
					`background: #ffffff`,
					`display: flex`,
					`flex-direction: column`,
					`justify-content: space-between`,
				].join(";");

				const rowsHtml = page.itemIndices
					.map((itemIdx) => buildItemRowHtml(quotationItems[itemIdx]))
					.join("");
				const showTable = page.itemIndices.length > 0 || page.isLastPage;
				const tableHtml = showTable
					? `
						<table style="width: 100%; border-collapse: collapse; table-layout: fixed;">
							${buildTableHeadHtml()}
							<tbody>${rowsHtml}</tbody>
							${page.isLastPage ? buildTotalRowHtml(totalGeral, meta.itemsCount, meta.unitsCount) : ""}
						</table>
					`
					: "";

				pageEl.innerHTML = `
					<div>
						${page.isFirstPage ? buildPage1HeaderHtml(meta) : buildContinuationBarHtml(meta, page.pageNumber, page.totalPages)}
						${tableHtml}
						${page.isLastPage ? buildObservationsHtml() : ""}
					</div>
					${buildPageFooterHtml(page.pageNumber, page.totalPages, meta)}
				`;
				stagingHost.appendChild(pageEl);

				const canvas = await window.html2canvas(pageEl, {
					scale: 2.5,
					width: PDF_PAGE_WIDTH_PX,
					height: PDF_PAGE_HEIGHT_PX,
					windowWidth: PDF_PAGE_WIDTH_PX,
					useCORS: true,
					logging: false,
					backgroundColor: "#ffffff",
				});

				const imgData = canvas.toDataURL("image/jpeg", 0.78);
				if (idx > 0) {
					pdf.addPage();
				}
				pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight, undefined, "FAST");
			}

			pdf.save(`faturamento_${now.getTime()}.pdf`);
			const pageWord = plan.length === 1 ? "página" : "páginas";
			$("#status-text").text(`PDF gerado (${plan.length} ${pageWord})!`);
		} catch (error) {
			console.error("[PDF] Erro ao gerar PDF multipágina:", error);
			$("#status-text").text("Erro ao gerar PDF.");
			Swal.fire(
				"Erro na Exportação",
				"Não foi possível gerar o PDF de faturamento. Tente novamente.",
				"error",
			);
		} finally {
			if (stagingHost.parentNode) {
				stagingHost.parentNode.removeChild(stagingHost);
			}
			$btn.prop("disabled", false);
			$btnLabel.text(originalLabel);
		}
	}

	$("#generate-pdf").on("click", function () {
		generateMultiPagePdf();
	});
});
