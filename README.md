# AI Image Classifier (CNN Model Integration)

A modern, professional, and responsive Image Classification web application powered by a Convolutional Neural Network (CNN). The application features a Python Flask backend, a SQLite database for audit logging, and a Bootstrap 5 + custom CSS frontend designed with a clean AI SaaS aesthetic.

---

## 🚀 Key Features

* **CNN Engine Integration**: Preprocesses user-uploaded images (resized to 224x224, normalized to `[0,1]`) and runs deep learning inference.
* **Intelligent Fallback Predictor**: Seamlessly switches to a deterministic, high-fidelity metadata-based heuristic simulation if TensorFlow/Keras is not installed or the model file is not compiled. This ensures the app runs instantly on any machine out-of-the-box.
* **Modern AI SaaS Design**: Clean header, glassmorphism overlays, fluid grid listings, and deep blue (`#2563EB`) accent branding.
* **Interactive Drag and Drop**: Drag-and-drop zone with instant hover triggers, file type validation (PNG, JPG, JPEG), and file size validation (max 5MB limit).
* **Live Previews & Loaders**: Immediate client-side rendering of image selection and a full-screen blurred loading backdrop during inference processing.
* **SQL Database History**: SQLite logging of file names, classified tags, confidence indexes, and classification dates. Includes single-click dynamic database truncation.

---

## 📂 Project Structure

```text
image_classifier/
│
├── app.py                      # Flask backend (routes, SQLite init, prediction handler)
├── generate_model.py           # Helper script to compile and save model.h5
│
├── model/
│   └── model.h5                # Compiled Keras CNN model file (auto-generated or trained)
│
├── static/
│   ├── css/
│   │   └── style.css           # Premium stylesheet (layout, glassmorphism, loader animations)
│   │
│   ├── js/
│   │   └── main.js             # Frontend interactions (drag-and-drop, preview, AJAX endpoints)
│   │
│   ├── uploads/                # Stores user-uploaded images (auto-created)
│   └── images/                 # Theme icons and assets
│
├── templates/
│   ├── base.html               # Shared layout (Bootstrap navbar, alerts, footer skeleton)
│   ├── index.html              # Landing dashboard & SQLite history logs
│   ├── predict.html            # Drag-and-drop upload portal with validation & animations
│   └── result.html             # Classification report with confidence score meter
│
├── requirements.txt            # Python environment dependencies
└── README.md                   # Setup and usage instruction guide
```

---

## 🛠️ Installation & Setup

Follow these commands in order to set up your environment and run the application locally.

### 1. Prerequisites
Ensure you have **Python 3.9 - 3.13** installed on your operating system.

### 2. Install Dependencies
Open your terminal inside the project directory and install the necessary requirements:

```bash
pip install -r requirements.txt
```

> [!NOTE]  
> If TensorFlow fails to install due to Python 3.13 platform wheels, you can still run the entire application. The backend will notice TensorFlow's absence and automatically switch to **Intelligent Fallback Simulation Mode** so the app remains fully functional for UI and dashboard testing.

### 3. Generate CNN Model File
If you have TensorFlow installed, compile and generate the baseline model file (`model/model.h5`):

```bash
python generate_model.py
```

*This script builds a custom 10-class CNN Keras architecture accepting `(224, 224, 3)` inputs, compiles it, and saves it directly into the `model/` folder.*

### 4. Run the Flask Web Application
Start the development server:

```bash
python app.py
```

Once running, navigate to:
**[http://127.0.0.1:5000](http://127.0.0.1:5000)** in your web browser.

---

## 🗄️ Database Architecture

The SQLite database (`database.db`) is automatically initialized on the first boot of the application. It consists of the following schema:

```sql
CREATE TABLE IF NOT EXISTS predictions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    filepath TEXT NOT NULL,
    predicted_class TEXT NOT NULL,
    confidence REAL NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🧠 CNN Classification Pipeline

1. **Upload**: User selects/drops image → client validates type/size.
2. **Preprocessing**: 
   * Image format conversion to RGB (handles PNG transparencies).
   * Spatial resizing to `(224, 224)` pixels.
   * Pixel value division by `255.0` to normalize into the `[0.0, 1.0]` float range.
   * Dimension expansion to shape `(1, 224, 224, 3)` for standard batch inference.
3. **Inference**:
   * Uses `model.predict()` to perform forward propagation.
   * Applies Argmax function on the output probabilities array to get the dominant class index.
   * Maps index to our class categories: *Cat, Dog, Car, Airplane, Flower, Fruit, Motorcycle, Human, Laptop, Watch*.
4. **Log & Render**: Inserts prediction into database, redirects and displays data metrics to the user.
