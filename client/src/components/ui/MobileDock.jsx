import React, { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Grid, Cpu, ShoppingBag, User, LayoutDashboard } from "lucide-react";
import { UserContext } from "../../context/UserContext";
import "./AstryxPrimitives.css";

export default function MobileDock({ cartCount = 0 }) {
  const { user } = useContext(UserContext);
  const { pathname } = useLocation();

  const items = [
    { to: "/", label: "Home", icon: Home, active: pathname === "/" },
    {
      to: "/products",
      label: "Catalog",
      icon: Grid,
      active: pathname.startsWith("/products") || pathname.startsWith("/product/"),
    },
    {
      to: "/ai-assistant",
      label: "Advisor",
      icon: Cpu,
      active: pathname === "/ai-assistant",
    },
    {
      to: "/cart",
      label: "Cart",
      icon: ShoppingBag,
      badge: cartCount > 0 ? cartCount : null,
      active: pathname === "/cart",
    },
    user?.role === "ADMIN"
      ? {
          to: "/admin/dashboard",
          label: "Admin",
          icon: LayoutDashboard,
          active: pathname.startsWith("/admin"),
        }
      : {
          to: user ? "/orders" : "/login",
          label: user ? "Orders" : "Account",
          icon: User,
          active: pathname === "/orders" || pathname === "/login" || pathname === "/signup",
        },
  ];

  return (
    <nav className="mobile-dock" aria-label="Mobile quick navigation">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            className={`mobile-dock-item ${item.active ? "is-active" : ""}`}
          >
            <span className="mobile-dock-icon">
              <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
              {item.badge !== null && item.badge !== undefined && (
                <span className="mobile-dock-badge mono">{item.badge}</span>
              )}
            </span>
            <span className="mobile-dock-label">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
