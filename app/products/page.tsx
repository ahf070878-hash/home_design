import { AdminConsole } from "@/components/admin-console";
import { DesignManager } from "@/components/design-manager";

export default function ProductsPage() {
  return <AdminConsole activeSection="products">
    <DesignManager/>
  </AdminConsole>;
}
