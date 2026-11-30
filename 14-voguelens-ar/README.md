# VogueLens AR: Virtual Try-On Apparel Storefront

**Project Blueprint #68**  
**Strict Reference & Stack:** `github.com/mithlesh-bit/E-commerce-site` + AR Try-On Module  
**Pipeline:** Apparel Catalog ➔ Camera Feed / Product Overlay ➔ Fit Preview ➔ Cart & Order Flow

---

## 1. System Overview

VogueLens AR is an interactive fashion e-commerce storefront delivering augmented-reality virtual try-on previews directly in the browser. Shoppers can explore a high-fashion apparel and accessories catalog, activate camera feeds or mannequin anchors, preview real-time 2D/3D overlays with scale and perspective adjustments, select sizes/colors, and transition directly from the AR viewport to cart checkout.

---

## 2. Architecture & Modules

The platform adheres to the strict blueprint structure:

- **`catalog_ui/`**: Fashion catalog management, multi-variant attributes (sizes XS–XXL, colors, fabrics), category filtering, and real-time inventory tracking.
- **`ar_tryon_overlay/`**: Computer vision and anchor calculation module for virtual try-on, mapping garment overlay bounding boxes, face/torso landmark anchors, and opacity/scale controls.
- **`asset_models/`**: 2D asset manifests, texture maps, 3D glTF/USDZ model metadata, and anchor point definitions for garments, glasses, hats, and accessories.
- **`checkout_flow/`**: Cart state synchronization from AR fit previews, selected size/variant locking, dynamic pricing, and order creation.
- **`tests/`**: Automated test suite validating catalog filtering, anchor landmark calculations, overlay transformations, and checkout conversions.

---

## 3. Core Functional Workflows

### 3.1 Apparel Catalog (`catalog_ui/`)
- Filter catalog by categories: `Tops`, `Dresses`, `Outerwear`, `Eyewear`, `Accessories`.
- Filter by color palette and size availability.
- Multi-variant SKU generation with pricing.

### 3.2 AR Try-On Overlay (`ar_tryon_overlay/`)
- Ingest camera frame metadata (resolution, aspect ratio, detected pose landmarks: nose, left shoulder, right shoulder, chest).
- Calculate normalized bounding boxes and dynamic scale factor:
  $$\text{Scale Factor} = \frac{\text{Distance}(\text{LeftShoulder}, \text{RightShoulder})}{\text{ReferenceWidth}}$$
- Adjust perspective rotation angle based on shoulder slope.
- Render overlay preview coordinates for WebGL/Canvas rendering.

### 3.3 Asset Models (`asset_models/`)
- Asset registry binding catalog products to AR textures and anchor types:
  - `TORSO`: Shirts, jackets, hoodies, dresses.
  - `FACE_EYES`: Sunglasses, optical frames.
  - `HEAD_CROWN`: Hats, caps, beanies.

### 3.4 AR-to-Cart Checkout Flow (`checkout_flow/`)
- 1-click "Add to Cart from AR" with currently previewed size and color variant.
- Cart quantity adjustment and order generation with subtotal calculation.

---

## 4. Verification & Testing

Run tests with:
```bash
npm test
```
Validates:
1. Catalog filtering by category, size, and color.
2. Pose anchor mapping and scale computation for torso and face items.
3. Live try-on overlay coordinate projection.
4. Seamless transition from try-on preview to cart and completed checkout order.
