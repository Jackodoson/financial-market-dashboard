const dashboardData = window.marketDashboardData;

if (!dashboardData) {
  throw new Error("缺少 marketDashboardData 数据对象。");
}

const numberFormatter = new Intl.NumberFormat("zh-CN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatNumber(value) {
  if (typeof value !== "number") {
    return value ?? "--";
  }

  return numberFormatter.format(value);
}

function formatSigned(value) {
  if (typeof value !== "number") {
    return value ?? "--";
  }

  return `${value > 0 ? "+" : value < 0 ? "" : ""}${formatNumber(value)}`;
}

function formatSignedPercent(value) {
  if (typeof value !== "number") {
    return value ?? "--";
  }

  return `${value > 0 ? "+" : value < 0 ? "" : ""}${formatNumber(value)}%`;
}

function getTrendClass(value) {
  if (value > 0) {
    return "trend-up";
  }

  if (value < 0) {
    return "trend-down";
  }

  return "trend-flat";
}

function setText(id, value) {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = value;
  }
}

function renderSource(item) {
  if (!item.sourceUrl) {
    return `来源：${item.source}`;
  }

  return `来源：<a class="source-link" href="${item.sourceUrl}" target="_blank" rel="noreferrer">${item.source}</a>`;
}

function renderDetailList(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return "";
  }

  return `
    <ul class="detail-list">
      ${items.map((item) => `<li>${item}</li>`).join("")}
    </ul>
  `;
}

function renderSummary() {
  const container = document.getElementById("summary-grid");

  container.innerHTML = dashboardData.summary
    .map((item) => `
      <article class="summary-tile">
        <p class="item-label">${item.label}</p>
        <p class="summary-value">${item.value}</p>
      </article>
    `)
    .join("");
}

function renderMarketCards(containerId, items, valueFormatter) {
  const container = document.getElementById(containerId);

  container.innerHTML = items
    .map((item) => `
      <article class="market-card">
        <div class="market-topline">
          <div>
            <p class="item-label">${item.group}</p>
            <p class="market-name">${item.name}</p>
            <span class="market-symbol">${item.symbol}</span>
          </div>
          <span class="change-pill ${getTrendClass(item.changePct)}">
            ${formatSignedPercent(item.changePct)}
          </span>
        </div>
        <p class="market-price">${valueFormatter(item)}</p>
        <div class="market-meta">
          <p class="market-note">${formatSigned(item.change)} / ${formatSignedPercent(item.changePct)}</p>
          <p class="market-note">${item.note}</p>
          ${renderDetailList(item.details)}
        </div>
        <span class="market-source">${renderSource(item)}</span>
      </article>
    `)
    .join("");
}

function renderProducts() {
  const container = document.getElementById("products-grid");

  container.innerHTML = dashboardData.productCatalogs
    .map((item) => `
      <article class="product-card">
        <header>
          <div>
            <p class="item-label">长沙银行 ${item.category}</p>
            <p class="product-title">${item.title}</p>
          </div>
          <span class="product-status">${item.status}</span>
        </header>
        <p class="product-highlight">公开更新日期：${item.updatedAt}</p>
        <p class="product-detail">${item.summary}</p>
        <div class="catalog-meta">
          <span class="catalog-meta-item">产品数量：${item.products.length}</span>
          <span class="catalog-meta-item">${renderSource(item)}</span>
        </div>
        ${
          item.products.length > 0
            ? `
              <div class="product-list">
                ${item.products
                  .map(
                    (product) => `
                      <article class="product-item">
                        <h3 class="product-item-title">${product.name}</h3>
                        <p class="product-item-meta">代码：${product.code}</p>
                        <p class="product-item-meta">发行机构：${product.issuer}</p>
                        <p class="product-item-meta">类型：${product.type}</p>
                        <div class="product-stat-grid">
                          <div class="product-stat">
                            <span class="product-stat-label">预估收益</span>
                            <strong class="product-stat-value">${product.expectedYield}</strong>
                          </div>
                          <div class="product-stat">
                            <span class="product-stat-label">期限</span>
                            <strong class="product-stat-value">${product.term}</strong>
                          </div>
                          <div class="product-stat">
                            <span class="product-stat-label">风险</span>
                            <strong class="product-stat-value">${product.risk}</strong>
                          </div>
                          <div class="product-stat">
                            <span class="product-stat-label">收益口径</span>
                            <strong class="product-stat-value">${product.yieldBasis}</strong>
                          </div>
                        </div>
                        <p class="product-item-note">${product.note}</p>
                      </article>
                    `
                  )
                  .join("")}
              </div>
            `
            : `
              <div class="empty-state">
                当日公开网页未检索到可稳定抓取的独立产品清单，建议保留人工补录入口。
              </div>
            `
        }
      </article>
    `)
    .join("");
}

function renderNews() {
  const container = document.getElementById("news-list");

  container.innerHTML = dashboardData.otherNews
    .map((item) => `
      <article class="news-item">
        <div>
          <p class="news-time">${item.time}</p>
        </div>
        <div>
          <h3 class="news-title">${item.title}</h3>
          <p class="news-summary">${item.summary}</p>
        </div>
        <div class="news-source">${item.source}</div>
      </article>
    `)
    .join("");
}

function renderMeta() {
  setText("dashboard-title", dashboardData.meta.title);
  setText("dashboard-subtitle", dashboardData.meta.subtitle);
  setText("target-time", dashboardData.meta.targetTime);
  setText("last-updated", dashboardData.meta.lastUpdated);
  setText("data-status", dashboardData.meta.statusText);
  setText(
    "demo-chip",
    dashboardData.meta.isDemo ? "当前为示例数据，自动更新后会替换为真实数据" : "当前为最新晨间数据"
  );
}

renderMeta();
renderSummary();
renderMarketCards("indices-grid", dashboardData.marketIndices, (item) => formatNumber(item.value));
renderMarketCards(
  "gold-grid",
  dashboardData.preciousMetals,
  (item) => item.displayValue ?? `${formatNumber(item.price)} ${item.unit}`
);
renderProducts();
renderNews();
