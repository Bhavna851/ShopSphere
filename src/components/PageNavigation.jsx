import { Link, useLocation, useNavigate } from "react-router-dom";
import "./PageNavigation.css";

function PageNavigation({ breadcrumbs = [], fallback = "/" }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    if (location.key !== "default") {
      navigate(-1);
      return;
    }

    navigate(fallback);
  };

  return (
    <nav className="page-navigation" aria-label="Page navigation">
      <div className="page-navigation-top">
        <Link className="page-navigation-logo" to="/">
          ShopSphere
        </Link>
        <button
          className="page-navigation-back"
          type="button"
          onClick={handleBack}
        >
          <span aria-hidden="true">←</span>
          Back
        </button>
      </div>

      <ol className="page-navigation-breadcrumbs">
        {breadcrumbs.map((item, index) => {
          const isCurrent = item.current || index === breadcrumbs.length - 1;

          return (
            <li key={`${item.label}-${index}`}>
              {isCurrent ? (
                <span aria-current="page">{item.label}</span>
              ) : item.to ? (
                <Link to={item.to}>{item.label}</Link>
              ) : (
                <span>{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default PageNavigation;
