# 🚗 M&M ACCESORIOS - Tienda Web Oficial

Sitio web y catálogo digital para la venta de **Alfombras Termoformadas 5D & Floorliners** automotrices, con pedidos directos a **WhatsApp (+58 414-3924368)**, control de stock y **Panel de Administración con resumen de ventas y edición total**.

---

## 📌 ¿Cómo abrir y usar la página web?

### Opción 1: Abrir directamente en el navegador (Sin instalar nada)
Haz doble clic sobre el archivo:
`C:\Users\USUARIO\.gemini\antigravity\scratch\mym_accesorios\index.html`
Se abrirá de inmediato en Google Chrome, Microsoft Edge o tu navegador preferido con el 100% de las funciones activas.

### Opción 2: Servidor Local (Recomendado)
El servidor ya se encuentra corriendo en tu equipo. Puedes abrir en tu navegador:
👉 **[http://localhost:3000](http://localhost:3000)**

Si deseas reiniciarlo en cualquier momento desde la terminal:
```bash
cd "C:\Users\USUARIO\.gemini\antigravity\scratch\mym_accesorios"
node server.js
```

---

## 🛠️ Características Principales

### 1. Catálogo Completo (209 Modelos Extraídos de los PDF)
- **Alfombras 5D (BY KATD):** Modelos termoformados con textura diamantada antideslizante, juegos de 3 y 4 piezas y bandejas de maletero.
- **Floorliners (PROMAT GROUP):** Bandejas de alto tráfico termoformadas con canales antiderrames y bordes altos.
- **Marcas Cubiertas:** Toyota, Ford, Chevrolet, Jeep, Hyundai, Kia, Mitsubishi, Changan, Chery, Suzuki, Renault, Fiat, Honda, Isuzu, JAC, Maxus, Mazda, MG, Dongfeng, Venucia, RAM, JMC, BAIC, Volkswagen y Daihatsu.

### 2. Compras y Pedidos a WhatsApp (+58 414-3924368)
- Botón **"Comprar por WhatsApp"** en cada producto o desde el carrito de compras.
- Formulario de despacho con:
  - Nombre, Cédula y Teléfono del cliente.
  - Ciudad y Estado de entrega.
  - Empresa de envío (MRW, Zoom, Tealca, Domesa o Entrega Personal).
  - Forma de pago (Pago Móvil a tasa BCV, Zelle, Divisas en efectivo o Transferencia).
  - Modelo y año exacto del vehículo para verificación previa.
- Generación automática del mensaje estructurado y apertura inmediata de WhatsApp.

### 3. Panel de Administración ("Panel Admin")
Acceso directo desde el botón **"Panel Admin"** en la barra superior.
- **PIN de Acceso por Defecto:** `1234`

#### Secciones del Administrador:
1. **Resumen de Ventas (Dashboard):**
   - Métricas en tiempo real: Total Ingresos ($ USD y Bs.), Total de Pedidos, Cantidad de Unidades en Inventario.
   - Historial de todas las ventas con fecha, datos del cliente, vehículo y artículos.
   - Selector para actualizar el estado del pedido: *Pendiente, Confirmado, Pagado, Despachado o Cancelado*.
   - Botón directo para abrir chat de WhatsApp con el cliente.
2. **Gestión de Stock y Productos ("Para cualquier edición"):**
   - Buscador rápido de productos.
   - Edición rápida de stock con botones **(+) y (-)**.
   - Edición en línea de precio en dólares.
   - Botón **"✏️ Editar"** para modificar nombre, modelo, año, categoría, descripción, fotos y códigos.
   - Botón **"➕ Nuevo Producto"** para añadir nuevas alfombras al catálogo.
   - Botón **"🗑️"** para eliminar productos.
3. **Ajustes y Respaldos:**
   - Modificación del número de WhatsApp receptor.
   - Actualización de la **Tasa Oficial BCV (Bs/$)** que recalcula en vivo todos los precios en la tienda.
   - **Descargar Copia de Seguridad (JSON)** y **Restaurar Copia de Seguridad**.
   - Botón para restablecer al catálogo inicial de los PDF cuando lo desees.
