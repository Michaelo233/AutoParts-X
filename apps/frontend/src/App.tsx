import "./App.css";

import { Route, Routes } from "react-router-dom";

import Layout from "./components/common/layout/Layout";
import StorageConsent from "./components/common/StorageConsent";
import { AutoPartCatalogProvider } from "./context/AutoPartCatalogContext";
import { StorageProvider } from "./context/StorageContext";
import { useUserParts } from "./hooks/useUserParts";

import Home from "./pages/Home";
import { MyParts } from "./pages/MyParts";
import AddAutoPartPage from "./pages/AddAutoPartPages";
import Product from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import VehicleModels from "./pages/VehicleModels";

function App() {
  const {
    currentUser,
    loading,
    error,
    handleRemovePart,
    handleToggleForSale,
    handleUpdatePrice,
  } = useUserParts();

  return (
    <StorageProvider>
      <AutoPartCatalogProvider>
        <StorageConsent />

        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="home" element={<Home />} />

            <Route path="sell-services" element={<Product />} />
            <Route path="products" element={<Product />} />
            <Route path="products/:id" element={<ProductDetails />} />

            <Route path="vehicle-models" element={<VehicleModels />} />

            <Route
              path="add-auto-part"
              element={
                <AddAutoPartPage
                  sellerName={currentUser?.userName ?? ""}
                  loading={loading}
                  error={error}
                />
              }
            />

            <Route
              path="myParts"
              element={
                <MyParts
                  user={currentUser}
                  loading={loading}
                  error={error}
                  onRemovePart={handleRemovePart}
                  onToggleSale={handleToggleForSale}
                  onUpdatePrice={handleUpdatePrice}
                />
              }
            />

            <Route
              path="myParts/addPart"
              element={
                <AddAutoPartPage
                  sellerName={currentUser?.userName ?? ""}
                  loading={loading}
                  error={error}
                />
              }
            />
          </Route>
        </Routes>
      </AutoPartCatalogProvider>
    </StorageProvider>
  );
}

export default App;
