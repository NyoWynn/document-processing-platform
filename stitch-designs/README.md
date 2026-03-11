# Stitch Screen Designs — Summary

## Project
- **Stitch Project ID:** `16250453111682804296`
- **URL:** https://stitch.withgoogle.com/projects/16250453111682804296

---

## Screen 1: Modern Admin Panel Records View
- **Screen ID:** `2287897a1f784880902322bca97360cd`
- **URL:** https://stitch.withgoogle.com/projects/16250453111682804296?node-id=2287897a1f784880902322bca97360cd
- **Image:** `../stitch_screen1_records_view.png`
- **Component:** `components/Records.tsx`

### Design Summary
A full-page data table view for managing document-processing records:
- Sidebar navigation with Dashboard / Registros / Analytics / Settings
- Breadcrumb: Admin Panel / Registros
- Search bar + status filter chips (Activo / Pendiente / Cancelado)
- Table columns: ID, Source ID, Fecha, Categoría, Monto, Estado, Descripción, Acciones
- Inline edit/delete actions (revealed on row hover)
- Pagination: 25 items/page, 1–25 of 250

---

## Screen 2: PDF Upload and ETL Processing Screen
- **Screen ID:** `0c16d81196cc4debb3d7451ae30838eb`
- **URL:** https://stitch.withgoogle.com/projects/16250453111682804296?node-id=0c16d81196cc4debb3d7451ae30838eb
- **Image:** `../stitch_screen2_pdf_upload.png`
- **Component:** `components/Dashboard.tsx`

### Design Summary
A document ingestion dashboard:
- Large drag-and-drop PDF upload zone with dashed border animation
- "Seleccionar Archivo" button (blue, rounded)
- Real-time processing list with animated progress bars
- Status labels: Extrayendo texto (blue), Mapeando datos (amber), Completado (emerald)
- Spinning loader icon for active files, checkmark for completed

---

## Tech Stack (Stitch Export)
- **Framework:** React + TypeScript (Vite)
- **Styling:** Tailwind CSS
- **Icons:** `lucide-react`
- **Animations:** `motion/react` (Framer Motion)

## Files
| File | Description |
|------|-------------|
| `index.html` | HTML entry point |
| `App.tsx` | Root layout with header + sidebar routing |
| `components/Sidebar.tsx` | Dark sidebar nav |
| `components/Dashboard.tsx` | PDF upload + ETL screen |
| `components/Records.tsx` | Admin records table view |
| `../stitch_screen1_records_view.png` | Screen 1 design image |
| `../stitch_screen2_pdf_upload.png` | Screen 2 design image |
