# 🍽️ SaborExpress — Plataforma Full-Stack de Delivery de Comida

**SaborExpress** es una aplicación web full-stack de pedidos y gestión de delivery enfocada en gastronomía peruana y comida rápida. Soporta flujos completos de trabajo para cuatro roles distintos —**Clientes**, **Cocina**, **Repartidores (Delivery)** y **Administradores**— con seguimiento de pedidos en tiempo real y cálculo de tarifas de envío según distrito en Lima.

🌐 **Demo en vivo (Frontend):** [https://github.io](https://github.io)

---

## ✨ Características Principales

### 🛍️ Experiencia del Cliente e Invitado
* **Menú Interactivo:** Explora platos por categoría (*Pizzas, Burgers, Peruanos, Entradas, Bebidas*), busca por nombre o ingrediente y visualiza los favoritos.
* **Carrito Inteligente:** Persistencia de carrito por usuario, selección individual de productos para comprar y cálculo automático de subtotales.
* **Tarifas por Distrito de Lima:** Cálculo automático del costo de envío según el distrito (*Chorrillos, Barranco, Miraflores, Surco, Lince, San Isidro, San Borja, La Molina*).
* **Checkout y Métodos de Pago Flexibles:** Soporta **Yape / Plin** (celular asociado y código de aprobación), **Tarjeta de Débito o Crédito** (validación segura sin almacenar datos sensibles de tarjeta ni CVV) y **Depósito en efectivo** (genera un código de referencia CIP y fecha límite de pago).
* **Seguimiento en Vivo:** Barra visual de progreso en 4 etapas (*Pendiente → Preparando → En camino → Entregado*), resumen de entregados hoy e historial completo de pedidos.
* **Gestión de Cuenta:** Edita datos de contacto, administra múltiples direcciones con selección de dirección principal y actualiza tu contraseña.

### 👨‍🍳 Operaciones de Cocina (`ops`)
* **Tablero de Preparación:** Contadores en vivo de pedidos en *Pendiente* y *Preparando*, tiempo transcurrido en minutos y notas especiales del cliente.
* **Avance en un Clic:** Cambia el estado de los pedidos de *Pendiente* → *Preparando* → *Listo para delivery*.

### 🛵 Portal de Reparto (`delivery`)
* **Gestión de Rutas y Entregas:** Visualiza pedidos listos para recoger, en camino y entregados en el día, con enlace directo al teléfono del cliente, dirección completa y tarifa de envío.
* **Actualización de Entrega:** Marca pedidos como *En camino* y confirma la entrega final (*Entregado*).

### 📊 Panel Administrativo (`admin`)
* **Métricas Operativas:** Filtra por fecha para revisar el volumen diario de pedidos, ventas totales (`S/`), tiempo promedio de entrega y productos activos u ocultos.
* **Gestión de Catálogo y Configuración:** Crea, edita y oculta o muestra productos del menú, categorías y métodos de pago disponibles en el checkout.

---

## 🛠️ Tecnologías Utilizadas

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend** | Angular (Standalone Components & Signals), TypeScript, Tailwind CSS v4 |
| **Backend** | Spring Boot, Java 25, Spring Data JPA / Hibernate |
| **Base de Datos** | PostgreSQL (alojado en Supabase) con cifrado de contraseñas `pgcrypto` |
| **CI/CD** | GitHub Actions (compilación con Maven y despliegue automático en GitHub Pages) |

---

## 📂 Estructura del Repositorio

```text
sistemaDelivery/
├── .github/workflows/
│   └── deploy.yml          # Pipeline CI/CD para verificar backend y desplegar en GitHub Pages
├── backend/                # API REST en Spring Boot (/api/catalog, /api/orders, /api/auth)
└── frontend/               # Aplicación SPA en Angular + Tailwind CSS
```

---

## 🔐 Cuentas de Demostración

Puedes probar cada rol utilizando las siguientes credenciales de prueba:

| Rol | Correo electrónico | Contraseña |
| :--- | :--- | :--- |
| **Cliente** | `cliente@saborexpress.pe` | `cliente123` |
| **Administrador** | `admin@saborexpress.pe` | `admin123` |
| **Cocina (`ops`)** | `cocina@saborexpress.pe` | `cocina123` |
| **Delivery** | `delivery@saborexpress.pe` | `delivery123` |

---

## 🚀 Instalación y Ejecución Local

### 1. Base de Datos (Supabase / PostgreSQL)
1. Crea una base de datos PostgreSQL (o un proyecto en Supabase) con la extensión `pgcrypto` habilitada.
2. Ejecuta el script DDL de creación de tablas y el script de datos iniciales (`app_user`, `products`, `menu_categories`, `delivery_zones`, `payment_methods`, `orders`, `order_items`).
3. Para bases de datos existentes, ejecuta [V2__order_item_note.sql](./backend/src/main/resources/db/migration/V2__order_item_note.sql), [V3__order_quantity_verification.sql](./backend/src/main/resources/db/migration/V3__order_quantity_verification.sql) y [V4__order_review_flags.sql](./backend/src/main/resources/db/migration/V4__order_review_flags.sql) antes de iniciar el backend. Estas migraciones guardan las notas, cantidades verificadas y marcas de revisión de cada pedido.

### 2. Backend (Spring Boot)
1. Configura las credenciales de tu base de datos en `backend/src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:postgresql://<HOST>:5432/postgres
   spring.datasource.username=<DB_USER>
   spring.datasource.password=<DB_PASSWORD>
   spring.jpa.hibernate.ddl-auto=validate
   ```
2. Inicia el servidor en `http://localhost:8080`:
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```

### 3. Frontend (Angular)
1. Instala las dependencias e inicia el servidor de desarrollo en `http://localhost:4200`:
   ```bash
   cd frontend
   npm install
   ng serve
   ```
