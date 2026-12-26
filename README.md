# Sweet Puffy — Bombón de Nube

Landing page estática de **Sweet Puffy** (malvaviscos artesanales en Santa Clara del Mar), sin dependencias externas ni paso de compilación.

## Incluye
- Presentaciones de **bolsitas individuales** y **cajas para compartir** (precios a consultar por WhatsApp).
- Sabores frutales surtidos, destaque de **doble sabor en cada malvavisco** y regla de combinación por caja.
- Galería de fotos reales con visor ampliado (`<dialog>`).
- Diseñador interactivo de tarjetitas personalizadas (Aniversarios, Mesa dulce, Agradecimiento y Baby Shower).
- Armador de consulta guiada hacia WhatsApp (`223 526 9826`) con copia rápida y borrador local.
- Contacto directo: Instagram [@sweetpuffy.ar](https://www.instagram.com/sweetpuffy.ar/) y mail [sweetpuffy@gmail.com](mailto:sweetpuffy@gmail.com).
- Aclaración transparente de ingredientes y gluten.

## Uso local
- Opción rápida: abrir `index.html` en el navegador.
- Con servidor local:
  ```bash
  node dev-server.mjs
  ```
  Luego abrir `http://127.0.0.1:4173/`.

## Pruebas
```bash
node --test tests/order-logic.test.mjs
```

## Publicación en GitHub Pages
1. Subir el repositorio a GitHub en la rama `main`.
2. En el repositorio, abrir **Settings → Pages**.
3. En **Build and deployment**, elegir **Deploy from a branch**, rama **`main`** y carpeta **`/ (root)`**.
4. Guardar para obtener la URL pública de la página.
