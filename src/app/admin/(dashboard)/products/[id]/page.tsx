import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/app/components/ui/button"
import { updateProductAction } from "@/app/admin/actions"
import { PageHeader } from "@/app/admin/components/page-header"
import { ProductForm } from "@/app/admin/components/product-form"
import { getProduct } from "@/app/lib/store"
import { formatDateTime } from "@/app/lib/utils"

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const product = await getProduct(id)

  if (!product) notFound()

  return (
    <>
      <PageHeader
        title={product.name}
        description={`Last updated ${formatDateTime(product.updatedAt)}`}
        actions={
          <Button asChild variant="outline">
            <Link href="/admin/products">
              <ArrowLeft className="h-4 w-4" />
              Back to products
            </Link>
          </Button>
        }
      />

      <div className="max-w-3xl">
        <ProductForm
          action={updateProductAction}
          product={product}
          submitLabel="Save changes"
        />
      </div>
    </>
  )
}
