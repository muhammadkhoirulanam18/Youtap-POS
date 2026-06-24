# POS Youtap — Migration Project Documentation

## Overview

Project ini adalah migrasi website company profile **POS Youtap Indonesia** dari static export Webflow ke stack modern menggunakan **Astro + Tailwind CSS + TypeScript**.

### Migration Goals

* Mengurangi biaya maintenance dari Webflow
* Meningkatkan performance & SEO
* Membuat arsitektur code lebih scalable
* Menghapus unused CSS/JS dari legacy export
* Menggunakan component-based architecture

---

# Tech Stack

## Legacy Stack

* Webflow Export
* HTML
* CSS
* JavaScript
* Static Assets

## New Stack

* Astro 5
* Tailwind CSS
* TypeScript
* Antigravity IDE
* Vercel / Cloudflare (Deployment)

---

# Project Structure

```bash
pos-youtap-id/
├── _legacy_site/         # Backup original Webflow export (DO NOT MODIFY)
├── public/
│   ├── css/
│   ├── fonts/
│   ├── images/
│   └── js/
│
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── shared/
│   │   │   ├── Navbar.astro
│   │   │   ├── Footer.astro
│   │   │   └── SEO.astro
│   │   │
│   │   ├── home/
│   │   ├── blog/
│   │   ├── feature/
│   │   └── pricing/
│   │
│   ├── layouts/
│   │   └── BaseLayout.astro
│   │
│   ├── pages/
│   └── styles/
│       └── global.css
```

---

# Important Rules

## DO NOT TOUCH

Folder berikut tidak boleh dimodifikasi:

```bash
_legacy_site/
```

Tujuan:

* Backup original export
* Reference design/layout
* Rollback jika migration gagal

---

# Migration Workflow

## Phase 1 — Audit

Checklist:

* [x] Analyze legacy pages
* [x] Detect reusable components
* [x] Asset extraction
* [x] Setup Astro project

---

## Phase 2 — Asset Migration

Status:

* [x] CSS moved to `/public/css`
* [x] JS moved to `/public/js`
* [x] Images moved to `/public/images`
* [x] Fonts moved to `/public/fonts`

---

## Phase 3 — Shared Components

Components:

* [x] Navbar
* [x] Footer
* [x] BaseLayout
* [ ] SEO component

Path:

```bash
src/components/shared/
```

---

## Phase 4 — Page Migration Order

Priority:

### Batch 1

* [ ] index.html → Home

Sections:

* Hero
* Feature Grid
* Pricing Preview
* CTA

### Batch 2

* [ ] harga.html → Pricing
* [ ] fitur.html → Features

### Batch 3

* [ ] blog.html → Blog Listing
* [ ] detail_blog.html → Blog Detail

### Batch 4

* [ ] tutorial.html
* [ ] tentang-kami.html

---

# Component Mapping

## Shared Components

* Navbar
* Footer
* SEO
* CTA

## Home Components

* Hero
* FeatureGrid
* Testimonial
* PricingCards

## Blog Components

* BlogCard
* BlogSidebar
* BlogPagination

## Pricing Components

* PricingCard
* PricingTable

---

# Tailwind Design Tokens

## Colors

To be generated from legacy palette.

Example:

```js
colors: {
  primary: "#0F172A",
  secondary: "#334155",
  accent: "#3B82F6",
  muted: "#F8FAFC"
}
```

---

# JavaScript Audit Classification

Each legacy JS file should be classified as:

## Keep

Required for core functionality.

## Replace

Replace with modern alternatives:

* Swiper
* Native JS
* Astro Islands

## Remove

Unused legacy scripts.

Examples:

* jQuery
* Webflow interactions
* Old animation libraries

---

# Performance Targets

## Lighthouse Goals

* Performance: 95+
* Accessibility: 90+
* Best Practices: 95+
* SEO: 100

---

# Coding Standards

## General Rules

* Use semantic HTML
* Mobile-first responsive
* Avoid duplicate components
* Avoid inline styles
* Prefer Tailwind utilities
* Keep components small and reusable

## Astro Rules

* Shared UI → `components/shared`
* Layout wrappers → `layouts`
* Page-specific UI → page folders

---

# Deployment

Target deployment:

* Vercel
  or
* Cloudflare Pages

---

# Notes

Migration should be incremental.

Recommended workflow:

1. Analyze
2. Migrate one page
3. Review
4. Refactor
5. Continue

Never migrate all pages at once.
