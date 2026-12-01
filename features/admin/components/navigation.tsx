import {
  LayoutDashboard,
  Package,
  Tags,
  Layers,
  ShoppingCart,
  Users,
  Ticket,
  Image,
  Settings,
  Inbox,
  Boxes,
  Factory,
  HardHat,
} from "lucide-react";

export const adminNavigation = [
  { group: "Overview", title: "Dashboard", href: "/admin", icon: LayoutDashboard },

  { group: "Sales", title: "Enquiries", href: "/admin/enquiries", icon: Inbox },
  { group: "Sales", title: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { group: "Sales", title: "Customers", href: "/admin/customers", icon: Users },
  { group: "Sales", title: "Coupons", href: "/admin/coupons", icon: Ticket },

  { group: "Factory", title: "Production", href: "/admin/production", icon: Factory },
  { group: "Factory", title: "Raw Materials", href: "/admin/materials", icon: Boxes },
  { group: "Factory", title: "Workers", href: "/admin/workers", icon: HardHat },

  { group: "Catalogue", title: "Products", href: "/admin/products", icon: Package },
  { group: "Catalogue", title: "Categories", href: "/admin/categories", icon: Tags },
  { group: "Catalogue", title: "Collections", href: "/admin/collections", icon: Layers },
  { group: "Catalogue", title: "Banners", href: "/admin/banners", icon: Image },

  { group: "Store", title: "Settings", href: "/admin/settings", icon: Settings },
];
