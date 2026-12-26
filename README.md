# Online Application & Registration Form

A clean, responsive **Online Application / Registration Form** built with **HTML5, CSS3, JavaScript, jQuery, and PHP**. It features client-side and server-side validation, AJAX submission without page reloads, smooth `fadeOut`/`fadeIn` transitions, and a printable confirmation card — with zero database dependencies.

## Project Structure

- `index.html` — Responsive application form UI
- `style.css` — Modern card layout, validation highlights, and print/PDF styles
- `script.js` — jQuery client-side validation, loading state, and `$.ajax` submission
- `submit.php` — PHP server-side sanitization/validation and HTML confirmation card generator
- `Dockerfile` — Container configuration using `php:8.2-apache`
- `README.md` — Local and cloud deployment instructions

---

## Option 1: Deploy for Free on Render (Using Docker)

1. **Push this project to GitHub** (or GitLab/Bitbucket) in a new repository.
2. Sign in to [Render](https://render.com/) and click **New +** → **Web Service**.
3. Connect your repository.
4. Configure the service:
   - **Runtime / Language:** `Docker`
   - **Instance Type:** `Free`
5. Click **Create Web Service**. Render will automatically build the `Dockerfile` and deploy your PHP application to a public `https://*.onrender.com` URL.

---

## Option 2: Deploy for Free on InfinityFree (Using FTP)

1. Sign up at [InfinityFree](https://www.infinityfree.com/) and create a free hosting account + subdomain.
2. Open your **Control Panel** or **Client Area** and note your **FTP Hostname, Username, and Password** (or open the built-in **Online File Manager**).
3. Navigate to the `htdocs/` folder on the server.
4. Upload `index.html`, `style.css`, `script.js`, and `submit.php` directly into `htdocs/`.
5. Visit your InfinityFree subdomain in a browser — your form is live!

---

## Running Locally

### Using Docker
```bash
docker build -t application-form .
docker run -p 8080:80 application-form
```
Then open `http://localhost:8080` in your browser.

### Using PHP Built-in Server
```bash
php -S localhost:8000
```
Then open `http://localhost:8000` in your browser.
