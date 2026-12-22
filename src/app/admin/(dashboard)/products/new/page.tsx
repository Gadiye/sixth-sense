import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/app/components/ui/button"
import { createProductAction } from "@/app/admin/actions"
import { PageHeader } from "@/app/admin/components/page-header"
import { ProductForm } from "@/app/admin/components/product-form"

export default function NewProductPage() {
  return (
    <>
      <PageHeader
        title="Add product"
        description="Create a new item for the store. Drafts stay hidden until you publish them."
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
          action={createProductAction}
          submitLabel="Create product"
        />
      </div>
    </>
  )
}
