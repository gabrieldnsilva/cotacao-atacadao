/**
 * Admin Dashboard Logic for Cotação Online Atacadão - Production Ready
 */

$(document).ready(function () {
	checkAuthStatus();

	// --- Authentication ---
	function checkAuthStatus() {
		$.get("../../api/auth/status/", function (res) {
			if (res && typeof res === "object" && res.logged_in === true) {
				showDashboard();
			} else {
				showLogin();
			}
		}).fail(function (xhr) {
			console.error("[AUTH] Status check failed:", xhr);
			showLogin();
		});
	}

	function showLogin() {
		$("#admin-dashboard").removeClass("is-visible");
		$("#logout-btn").hide();
		$("#login-section").show();
		setTimeout(() => {
			$("#username").trigger("focus");
		}, 50);
	}

	function showDashboard() {
		$("#login-section").hide();
		$("#admin-dashboard").addClass("is-visible");
		$("#logout-btn").show();
		loadDashboardStats();
	}

	function parseStatsDate(res) {
		const raw =
			res &&
			(res.last_update_iso ||
				(res.last_update && res.last_update !== "Nunca"
					? res.last_update.replace(" ", "T")
					: null));
		if (!raw) return null;
		const parsed = new Date(raw);
		return Number.isNaN(parsed.getTime()) ? null : parsed;
	}

	function loadDashboardStats() {
		$.get("../../api/catalog/stats/", function (res) {
			if (!res || typeof res.total === "undefined") {
				console.warn("[STATS] Invalid stats response received:", res);
				return;
			}

			const total = Number(res.total) || 0;
			$("#stat-total-items").text(total.toLocaleString("pt-BR"));

			const $updateCard = $("#stat-last-update-card");
			const $updateVal = $("#stat-last-update");
			const $updateHint = $("#stat-last-update-hint");
			const parsedDate = parseStatsDate(res);

			if (parsedDate) {
				$updateVal.text(parsedDate.toLocaleString("pt-BR"));
				if (res.is_today === true) {
					$updateCard.removeClass("is-stale");
					$updateHint.text("Atualizado hoje (vigente para operação)");
				} else {
					$updateCard.addClass("is-stale");
					$updateHint.text("Desatualizado — recomenda-se nova importação hoje");
				}
			} else {
				$updateVal.text("Nunca");
				$updateCard.addClass("is-stale");
				$updateHint.text("Nenhum catálogo importado ainda");
			}

			if (res.status === "online") {
				$("#stat-db-status").html(`
					Online
					<ion-icon name="checkmark-circle" class="text-success"></ion-icon>
				`);
			}
		}).fail(function (err) {
			console.error("[STATS] Error loading dashboard stats:", err);
		});
	}

	$("#toggle-password").on("click", function () {
		const $pwd = $("#password");
		const isPassword = $pwd.attr("type") === "password";
		$pwd.attr("type", isPassword ? "text" : "password");
		$(this)
			.find("ion-icon")
			.attr("name", isPassword ? "eye-off-outline" : "eye-outline");
		$(this).attr("aria-label", isPassword ? "Ocultar senha" : "Mostrar senha");
	});

	$("#login-form").on("submit", function (e) {
		e.preventDefault();
		const username = $("#username").val();
		const password = $("#password").val();
		const $btn = $("#login-submit-btn");
		const $btnLabel = $btn.find("span");
		const originalText = $btnLabel.text();

		$btn.prop("disabled", true);
		$btnLabel.text("AUTENTICANDO...");

		$.ajax({
			url: "../../api/login/",
			type: "POST",
			contentType: "application/json",
			data: JSON.stringify({ username, password }),
			success: function (res) {
				if (typeof res === "object" && res !== null && res.success === true) {
					Swal.fire({
						icon: "success",
						title: "Bem-vindo!",
						text: res.message || "Login realizado com sucesso.",
						timer: 1300,
						showConfirmButton: false,
					}).then(() => {
						showDashboard();
					});
				} else {
					console.error("[LOGIN] Non-success JSON payload received:", res);
					Swal.fire({
						icon: "error",
						title: "Falha no Login",
						text: res && res.message ? res.message : "Credenciais inválidas.",
					});
				}
			},
			error: function (xhr) {
				console.error("[LOGIN] Request failed:", xhr);
				let msg = "Credenciais inválidas.";
				if (xhr.responseJSON && xhr.responseJSON.message) {
					msg = xhr.responseJSON.message;
				}
				Swal.fire({
					icon: "error",
					title: "Falha no Login",
					text: msg,
				});
			},
			complete: function () {
				$btn.prop("disabled", false);
				$btnLabel.text(originalText);
			},
		});
	});

	$("#logout-btn").on("click", function () {
		$.post("../../api/logout/", function () {
			showLogin();
		}).fail(function () {
			showLogin();
		});
	});

	// --- CSV Upload & Drag-and-Drop ---
	const $dropzone = $("#upload-dropzone");
	const fileInput = document.getElementById("catalog_csv");

	function formatFileSize(bytes) {
		if (!bytes) return "0 KB";
		if (bytes >= 1024 * 1024) {
			return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
		}
		return `${Math.max(1, Math.round(bytes / 1024))} KB`;
	}

	function updateSelectedFileUI(file) {
		if (file) {
			$dropzone.addClass("has-file");
			$("#file-name").text(file.name);
			$("#selected-file-summary").text(`${file.name} (${formatFileSize(file.size)})`);
			$("#selected-file-meta").addClass("is-visible");
		} else {
			$dropzone.removeClass("has-file is-dragover");
			$("#file-name").text("Clique ou arraste o arquivo .CSV aqui");
			$("#selected-file-summary").text("");
			$("#selected-file-meta").removeClass("is-visible");
		}
	}

	function clearSelectedFile() {
		$("#upload-form")[0].reset();
		updateSelectedFileUI(null);
	}

	$dropzone.on("click", function () {
		fileInput.click();
	});

	$dropzone.on("keydown", function (e) {
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			fileInput.click();
		}
	});

	$dropzone.on("dragenter dragover", function (e) {
		e.preventDefault();
		e.stopPropagation();
		$dropzone.addClass("is-dragover");
	});

	$dropzone.on("dragleave dragend", function (e) {
		e.preventDefault();
		e.stopPropagation();
		$dropzone.removeClass("is-dragover");
	});

	$dropzone.on("drop", function (e) {
		e.preventDefault();
		e.stopPropagation();
		$dropzone.removeClass("is-dragover");

		const files = e.originalEvent.dataTransfer && e.originalEvent.dataTransfer.files;
		if (!files || files.length === 0) return;

		const dropped = files[0];
		if (!dropped.name.toLowerCase().endsWith(".csv")) {
			Swal.fire("Formato Inválido", "Selecione um arquivo com extensão .csv.", "warning");
			return;
		}

		try {
			const dt = new DataTransfer();
			dt.items.add(dropped);
			fileInput.files = dt.files;
		} catch (err) {
			console.warn("[UPLOAD] DataTransfer fallback:", err);
		}
		updateSelectedFileUI(dropped);
	});

	$("#catalog_csv").on("change", function () {
		updateSelectedFileUI(this.files && this.files[0] ? this.files[0] : null);
	});

	$("#clear-file-btn").on("click", function () {
		clearSelectedFile();
	});

	$("#upload-form").on("submit", function (e) {
		e.preventDefault();

		if (!fileInput.files || !fileInput.files[0]) {
			Swal.fire("Erro", "Por favor, selecione um arquivo CSV.", "error");
			return;
		}

		const formData = new FormData();
		formData.append("catalog_csv", fileInput.files[0]);

		$("#loading").css("display", "flex");
		$("#upload-submit-btn").prop("disabled", true);

		$.ajax({
			url: "../../api/catalog/upload/",
			type: "POST",
			data: formData,
			processData: false,
			contentType: false,
			success: function (res) {
				$("#loading").hide();
				if (typeof res === "object" && res !== null && res.success === true) {
					const count = typeof res.count !== "undefined" ? res.count : 0;
					Swal.fire({
						icon: "success",
						title: "Catálogo Atualizado",
						text: `${count.toLocaleString("pt-BR")} itens foram importados com sucesso.`,
						confirmButtonColor: "#27ae60",
					});
					clearSelectedFile();
					loadDashboardStats();
				} else {
					console.error("[UPLOAD] Non-success JSON payload received:", res);
					let msg = "Erro ao processar catálogo.";
					if (res && res.message) {
						msg = res.message;
					}
					Swal.fire({
						icon: "error",
						title: "Falha na Importação",
						text: msg,
					});
				}
			},
			error: function (xhr) {
				$("#loading").hide();
				console.error("[UPLOAD] Server Error Response:", xhr.responseText);

				let msg = "Erro ao processar arquivo.";
				if (xhr.responseJSON && xhr.responseJSON.message) {
					msg = xhr.responseJSON.message;
				} else if (xhr.responseText) {
					msg = "Erro do Servidor: " + xhr.responseText.substring(0, 100);
				}

				Swal.fire({
					icon: "error",
					title: "Falha na Importação",
					text: msg,
				});
			},
			complete: function () {
				$("#upload-submit-btn").prop("disabled", false);
			},
		});
	});
});
