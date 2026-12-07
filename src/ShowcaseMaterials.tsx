import { useRef } from "react";
import { ArrowDown, ArrowUpRight, ChevronDown, Layers, X } from "lucide-react";
import { Link } from "react-router-dom";
import { materialCatalog, materialCategories, suppliers } from "./demo-v2";
import { publicAsset } from "./config";
import "./showcase-materials.css";

const materialImages: Record<string, string | undefined> = {
  M01: "straw.webp",
  M02: "frame.webp",
  M03: "fasteners.webp",
  M04: "opening.webp",
  M05: "roof.webp",
  M06: "energy.webp",
  M07: "sandwich-panel.webp",
  M08: "waterproofing.webp",
  M09: "sealant.webp",
  M10: "solar-panel.webp",
};

const featuredMaterialIds = ["M01", "M02", "M04", "M05"];

export default function ShowcaseMaterials() {
  const catalogDialog = useRef<HTMLDialogElement>(null);
  const catalogTrigger = useRef<HTMLButtonElement>(null);

  return (
    <section
      id="materials"
      className="sh-materials"
      aria-labelledby="showcase-materials-title"
      tabIndex={-1}
    >
      <div className="sh-shell">
        <p className="sh-section-label">材料推荐</p>
        <div className="sh-materials-heading">
          <div>
            <h2 id="showcase-materials-title">先认识材料，<br />再找供应方</h2>
            <p>从墙体、骨架到门窗与饰面，按用途了解建房要用的材料。</p>
          </div>
          <button
            ref={catalogTrigger}
            className="sh-materials-all"
            type="button"
            aria-haspopup="dialog"
            aria-controls="materials-catalog"
            onClick={() => catalogDialog.current?.showModal()}
          >
            浏览全部材料 <ArrowDown size={15} aria-hidden="true" />
          </button>
        </div>

        <ul className="sh-materials-list" aria-label="常用材料参考">
          {featuredMaterialIds.map((id) => {
            const material = materialCatalog.find((item) => item.id === id);
            const image = materialImages[id];
            if (!material || !image) return null;
            const category = materialCategories.find((item) => item.id === material.category);
            return (
              <li key={material.id}>
                <Link
                  className="sh-materials-item"
                  to={`/suppliers?material=${encodeURIComponent(material.id)}#sh-suppliers-resources`}
                  aria-label={`查看${material.name}及相关供应方`}
                >
                  <span className="sh-materials-visual" aria-hidden="true">
                    <img
                      src={publicAsset(`/showcase/materials/${image}`)}
                      alt=""
                      width={560}
                      height={560}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <div className="sh-materials-copy">
                    <span className="sh-materials-category">{category?.name}</span>
                    <h3>{material.name}</h3>
                    <span className="sh-materials-purpose">{material.purpose}</span>
                    <span className="sh-materials-item-bottom">
                      <span>{material.quantityLabel}</span>
                      <span className="sh-materials-item-link">查看材料与供应方</span>
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="sh-materials-note">规格与用量随建设方案确认，供应与交期请向厂家咨询。</p>
      </div>
      <dialog
        ref={catalogDialog}
        id="materials-catalog"
        className="sh-material-drawer"
        aria-labelledby="materials-catalog-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={() => catalogTrigger.current?.focus({ preventScroll: true })}
      >
        <div className="sh-material-drawer-frame">
          <header className="sh-material-drawer-header">
            <div className="sh-material-drawer-title">
              <Layers size={21} aria-hidden="true" />
              <h2 id="materials-catalog-title">全部材料</h2>
              <span>{materialCatalog.length} 项</span>
            </div>
            <button type="button" className="sh-material-drawer-close" aria-label="关闭材料清单" onClick={() => catalogDialog.current?.close()}>
              <X size={20} aria-hidden="true" />
            </button>
          </header>
          <ul className="sh-material-drawer-list">
            {materialCatalog.map((material) => {
              const matchingSuppliers = suppliers.filter((supplier) => supplier.materialIds.includes(material.id));
              const image = materialImages[material.id];
              return (
                <li key={material.id}>
                  <details
                    name="materials-catalog-item"
                    onToggle={(event) => {
                      if (event.currentTarget.open) event.currentTarget.scrollIntoView({ block: "nearest" });
                    }}
                  >
                    <summary className="sh-material-drawer-row">
                      <span className="sh-material-drawer-thumb" aria-hidden="true">
                        {image ? (
                          <img
                            src={publicAsset(`/showcase/materials/${image}`)}
                            alt=""
                            width={48}
                            height={48}
                            loading="lazy"
                            decoding="async"
                          />
                        ) : <Layers size={20} />}
                      </span>
                      <span><strong>{material.name}</strong><small>{material.purpose}</small></span>
                      <ChevronDown className="sh-material-drawer-chevron" size={16} aria-hidden="true" />
                    </summary>
                    <div className="sh-material-drawer-suppliers">
                      {matchingSuppliers.map((supplier) => (
                        <div className="sh-material-drawer-supplier" key={supplier.id}>
                          <span><strong>{supplier.name}</strong><small>{supplier.location}</small></span>
                          <a
                            href={supplier.website}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`查看${supplier.name}的产品资料（新标签页）`}
                          >
                            产品资料 <ArrowUpRight size={13} aria-hidden="true" />
                          </a>
                        </div>
                      ))}
                      {!matchingSuppliers.length && <small>暂无公开供应方资料</small>}
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        </div>
      </dialog>
    </section>
  );
}
