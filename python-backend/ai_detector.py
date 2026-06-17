from ultralytics import YOLO
import cv2

# Load YOLO model
model = YOLO("yolov8n.pt")


def detect_person(image_path):

    results = model(image_path)

    image = cv2.imread(image_path)

    person_detected = False
    person_count = 0

    for result in results:

        for box in result.boxes:

            class_id = int(box.cls.item())
            confidence = float(box.conf.item())

            # Only count person class
            # YOLO class 0 = person
            if class_id == 0 and confidence > 0.5:

                person_detected = True
                person_count += 1

                x1, y1, x2, y2 = map(
                    int,
                    box.xyxy[0]
                )

                # Draw box
                cv2.rectangle(
                    image,
                    (x1, y1),
                    (x2, y2),
                    (0, 255, 0),
                    2
                )

                # Add label
                label = (
                    f"Person {person_count}"
                )

                cv2.putText(
                    image,
                    label,
                    (x1, y1 - 10),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.7,
                    (0, 255, 0),
                    2
                )

    # Save updated image
    cv2.imwrite(
        image_path,
        image
    )

    return {
        "personDetected": person_detected,
        "personCount": person_count
    }