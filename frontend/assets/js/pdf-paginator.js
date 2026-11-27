/**
 * Deterministic DOM-height-based multi-page PDF pagination engine.
 * Works both in browser (window.PdfPaginator) and Node tests (module.exports).
 */
(function (root, factory) {
	if (typeof module === "object" && module.exports) {
		module.exports = factory();
	} else {
		root.PdfPaginator = factory();
	}
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
	/**
	 * Plan how item row indices distribute across A4 pages without cutting rows or barcodes,
	 * ensuring the final summary block (Total + Observations) never overflows or clips.
	 *
	 * @param {Object} params
	 * @param {number[]} params.rowHeights - Measured height in px for each item row
	 * @param {number} params.firstPageAvailableHeight - Available height for rows on page 1 (before page footer)
	 * @param {number} params.continuationAvailableHeight - Available height for rows on pages 2+ (before page footer)
	 * @param {number} params.footerBlockHeight - Combined height of Total row + Observations block
	 * @param {number} [params.pageFooterHeight=0] - Reserved height for page numbering footer
	 * @returns {Array<{pageNumber:number,totalPages:number,isFirstPage:boolean,isLastPage:boolean,itemIndices:number[]}>}
	 */
	function paginatePdfItems({
		rowHeights,
		firstPageAvailableHeight,
		continuationAvailableHeight,
		footerBlockHeight,
		pageFooterHeight = 0,
	}) {
		if (!Array.isArray(rowHeights) || rowHeights.length === 0) {
			return [];
		}

		const firstLimit = Math.max(1, Number(firstPageAvailableHeight || 0) - Number(pageFooterHeight || 0));
		const contLimit = Math.max(1, Number(continuationAvailableHeight || 0) - Number(pageFooterHeight || 0));
		const summaryHeight = Math.max(0, Number(footerBlockHeight || 0));

		const pages = [[]];
		let currentUsed = 0;

		for (let i = 0; i < rowHeights.length; i += 1) {
			const h = Math.max(1, Number(rowHeights[i]) || 0);
			const current = pages[pages.length - 1];
			const limit = pages.length === 1 ? firstLimit : contLimit;

			if (current.length > 0 && currentUsed + h > limit) {
				pages.push([i]);
				currentUsed = h;
			} else {
				current.push(i);
				currentUsed += h;
			}
		}

		const lastLimit = pages.length === 1 ? firstLimit : contLimit;
		if (currentUsed + summaryHeight > lastLimit) {
			const lastPage = pages[pages.length - 1];
			if (lastPage.length >= 2) {
				const lastIdx = lastPage[lastPage.length - 1];
				const lastH = Math.max(1, Number(rowHeights[lastIdx]) || 0);
				if (lastH + summaryHeight <= contLimit) {
					lastPage.pop();
					pages.push([lastIdx]);
				} else {
					pages.push([]);
				}
			} else {
				pages.push([]);
			}
		}

		const totalPages = pages.length;
		return pages.map((itemIndices, idx) => ({
			pageNumber: idx + 1,
			totalPages,
			isFirstPage: idx === 0,
			isLastPage: idx === totalPages - 1,
			itemIndices,
		}));
	}

	return { paginatePdfItems };
});
