import os
import numpy as np

def create_and_save_model():
    print("Attempting to generate CNN model...")
    try:
        import tensorflow as tf
        from tensorflow.keras import layers, models
        
        # Define a simple CNN architecture
        model = models.Sequential([
            layers.Input(shape=(224, 224, 3)),
            layers.Conv2D(16, (3, 3), activation='relu'),
            layers.MaxPooling2D((2, 2)),
            layers.Conv2D(32, (3, 3), activation='relu'),
            layers.MaxPooling2D((2, 2)),
            layers.Conv2D(64, (3, 3), activation='relu'),
            layers.MaxPooling2D((2, 2)),
            layers.Flatten(),
            layers.Dense(64, activation='relu'),
            layers.Dense(10, activation='softmax')
        ])
        
        # Compile the model
        model.compile(
            optimizer='adam',
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )
        
        # Ensure the output directory exists
        os.makedirs('model', exist_ok=True)
        
        # Save the model
        model.save('model/model.h5')
        print("Success: Model successfully generated and saved to model/model.h5")
        return True
    except ImportError:
        print("TensorFlow is not installed. Skipping model file generation.")
        print("The web application will run in fallback simulation mode until TensorFlow is installed.")
        # Create a dummy model file to satisfy requirements if needed, or let app.py handle the missing model.
        # We will create an empty model folder so it exists.
        os.makedirs('model', exist_ok=True)
        return False
    except Exception as e:
        print(f"Error generating model: {e}")
        return False

if __name__ == "__main__":
    create_and_save_model()
