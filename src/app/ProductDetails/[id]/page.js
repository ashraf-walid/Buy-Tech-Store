// ISR: revalidates every 60 seconds automatically in production
export const revalidate = 60;

import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { connectDB } from "@/lib/mongoose";
import Product from "@/models/Product";
import Header from "@/components/Header/index";
import Footer from "@/components/footer/Footer";

import ImageGallery from "@/components/productDetail/ImageGallery";
import ProductInfo from "@/components/productDetail/ProductInfo";
import ProductActions from "@/components/productDetail/ProductActions";
import SpecificationTable from "@/components/productDetail/SpecificationTable";

// ── Metadata ─────────────────────────────────────────────
export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    await connectDB();
    const product = await Product.findById(id).select("name brand description").lean();
    if (!product) return { title: "المنتج غير موجود" };
    return {
      title: `${product.name} – Buy Tech`,
      description: product.description || `${product.brand} – ${product.name}`,
    };
  } catch {
    return { title: "Buy Tech" };
  }
}

// ── Page ──────────────────────────────────────────────────
export default async function ProductDetails({ params }) {
  const { id } = await params;

  // Fetch only the requested product — no need to load all products
  await connectDB();
  const raw = await Product.findById(id).lean();

  if (!raw) notFound();

  // Serialize Mongoose ObjectIds and dates to plain JSON before passing to client components
  const product = JSON.parse(JSON.stringify(raw));

  return (
    <>
      <Header />
      <div dir="ltr" className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

          {/* Breadcrumb */}
          <nav className="flex mb-8" aria-label="Breadcrumb">
            <ol className="flex items-center space-x-2">
              <li>
                <Link href="/" className="text-gray-500 hover:text-gray-700">
                  <Home className="h-5 w-5" />
                </Link>
              </li>
              <li>
                <div className="flex items-center">
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                  <Link href="/" className="ml-2 text-sm font-medium text-gray-500 hover:text-gray-700">
                    الرئيسية
                  </Link>
                </div>
              </li>
              <li>
                <div className="flex items-center">
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                  <span className="ml-2 text-sm font-medium text-gray-500">
                    {product.name}
                  </span>
                </div>
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Image gallery */}
            <div>
              <ImageGallery
                images={product.images || []}
                mainImage={product.image || null}
                productName={product.name || "Product image"}
              />
            </div>

            {/* Product info + actions */}
            <div className="flex flex-col gap-8">
              <div className="bg-white rounded-2xl shadow-sm p-8 space-y-6">
                <ProductInfo
                  name={product.name || "غير معروف"}
                  description={product.description || "لا يوجد وصف متاح"}
                  brand={product.brand || "غير معروف"}
                  price={product.price || 0}
                />

                <div className="border-t border-gray-100 pt-6">
                  {/* ProductActions is a self-contained Client Component that manages the cart independently */}
                  <ProductActions productId={product._id} />
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm p-8">
                <h2 className="text-xl text-end font-semibold text-gray-900 mb-6">
                  المواصفات
                </h2>
                <SpecificationTable
                  specifications={Object.entries(product.specs || {}).map(
                    ([key, value]) => ({ placeholder: key, value })
                  )}
                />
              </div>
            </div>
          </div>

        </div>
      </div>
      <Footer />
    </>
  );
}
