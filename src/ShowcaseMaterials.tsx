import { Link } from "react-router-dom";
import { materialCategories, materials } from "./demo-v2";
import { publicAsset } from "./config";
import "./showcase-materials.css";

const featuredMaterials = [
  { id: "M01", image: "straw.webp" },
  { id: "M02", image: "frame.webp" },
  { id: "M04", image: "opening.webp" },
  { id: "M05", image: "roof.webp" },
];

export default function ShowcaseMaterials() {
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
          <Link className="sh-materials-all" to="/suppliers">浏览全部材料</Link>
        </div>

        <ul className="sh-materials-list" aria-label="常用材料参考">
          {featuredMaterials.map((featured) => {
            const material = materials.find((item) => item.id === featured.id);
            if (!material) return null;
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
                      src={publicAsset(`/showcase/materials/${featured.image}`)}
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
        <p className="sh-materials-note">具体规格与用量随建设方案确认，供应方信息为示例资源。</p>
      </div>
    </section>
  );
}
