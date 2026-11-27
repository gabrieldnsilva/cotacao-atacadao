import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { paginatePdfItems } = require("../../frontend/assets/js/pdf-paginator.js");

function flattenPages(plan) {
	return plan.flatMap((page) => page.itemIndices);
}

function assertValidPlan(plan, rowHeights, config) {
	const {
		firstPageAvailableHeight,
		continuationAvailableHeight,
		footerBlockHeight,
		pageFooterHeight = 0,
	} = config;
	const firstLimit = firstPageAvailableHeight - pageFooterHeight;
	const contLimit = continuationAvailableHeight - pageFooterHeight;

	assert.equal(plan.length > 0, true);
	assert.deepEqual(
		flattenPages(plan),
		Array.from({ length: rowHeights.length }, (_, idx) => idx),
		"Every item index must appear exactly once in order",
	);

	plan.forEach((page, idx) => {
		assert.equal(page.pageNumber, idx + 1);
		assert.equal(page.totalPages, plan.length);
		assert.equal(page.isFirstPage, idx === 0);
		assert.equal(page.isLastPage, idx === plan.length - 1);

		const rowsHeight = page.itemIndices.reduce((sum, itemIdx) => sum + rowHeights[itemIdx], 0);
		const extraFooter = page.isLastPage ? footerBlockHeight : 0;
		const limit = page.isFirstPage ? firstLimit : contLimit;

		if (page.itemIndices.length > 1 || page.isLastPage) {
			assert.equal(
				rowsHeight + extraFooter <= limit,
				true,
				`Page ${page.pageNumber} overflowed: ${rowsHeight + extraFooter} > ${limit}`,
			);
		}
	});
}

test("empty item list returns empty plan", () => {
	const plan = paginatePdfItems({
		rowHeights: [],
		firstPageAvailableHeight: 650,
		continuationAvailableHeight: 950,
		footerBlockHeight: 160,
		pageFooterHeight: 30,
	});
	assert.deepEqual(plan, []);
});

test("small quotation (3 items) fits on a single page", () => {
	const rowHeights = [46, 46, 46];
	const config = {
		rowHeights,
		firstPageAvailableHeight: 680,
		continuationAvailableHeight: 960,
		footerBlockHeight: 160,
		pageFooterHeight: 32,
	};
	const plan = paginatePdfItems(config);
	assert.equal(plan.length, 1);
	assert.equal(plan[0].isFirstPage, true);
	assert.equal(plan[0].isLastPage, true);
	assertValidPlan(plan, rowHeights, config);
});

test("boundary (~10 items) pulls last item to page 2 when summary block overflows to avoid orphan total", () => {
	// firstLimit = 680 - 30 = 650; 10 rows * 56 = 560 <= 650, but 560 + 160 = 720 > 650!
	// Widow/orphan protection pulls item index 9 to Page 2 so Page 2 has [9] + Total.
	const rowHeights = Array(10).fill(56);
	const config = {
		rowHeights,
		firstPageAvailableHeight: 680,
		continuationAvailableHeight: 980,
		footerBlockHeight: 160,
		pageFooterHeight: 30,
	};
	const plan = paginatePdfItems(config);
	assert.equal(plan.length, 2);
	assert.deepEqual(plan[0].itemIndices, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
	assert.deepEqual(plan[1].itemIndices, [9]);
	assertValidPlan(plan, rowHeights, config);
});

test("Black Friday stress test (15, 25, and 60 items with multi-line descriptions)", () => {
	for (const count of [15, 25, 60]) {
		const rowHeights = Array.from({ length: count }, (_, idx) =>
			idx % 4 === 0 ? 74 : idx % 3 === 0 ? 60 : 48,
		);
		const config = {
			rowHeights,
			firstPageAvailableHeight: 660,
			continuationAvailableHeight: 960,
			footerBlockHeight: 170,
			pageFooterHeight: 34,
		};
		const plan = paginatePdfItems(config);
		assert.equal(plan.length >= 2, true, `Expected >=2 pages for ${count} items`);
		assertValidPlan(plan, rowHeights, config);
	}
});

test("single oversized row makes forward progress without infinite loop", () => {
	const rowHeights = [900, 48];
	const plan = paginatePdfItems({
		rowHeights,
		firstPageAvailableHeight: 660,
		continuationAvailableHeight: 960,
		footerBlockHeight: 160,
		pageFooterHeight: 30,
	});
	assert.equal(plan.length, 2);
	assert.deepEqual(flattenPages(plan), [0, 1]);
});
