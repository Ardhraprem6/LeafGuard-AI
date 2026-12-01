
_OOD_FALLBACK = {
    "display": "Unrecognized / Out-of-Distribution (OOD) Leaf",
    "crop": "Unrecognized Species",
    "disease": "Out-of-Distribution Specimen",
    "severity": "N/A",
    "summary": "This specimen falls outside the 14 trained crop species. No diagnosis or chemical treatment is recommended.",
    "organic": [],
    "chemical": [],
    "prevention": ["Verify that the leaf belongs to one of the 14 supported crops before scanning."],
}

"""Disease knowledge base + reliability-gated recommendation logic."""

KB = [
    # (keywords, entry) - first match wins, so specific keys come first
    (["yellow leaf curl", "yellowleaf", "curl virus"], {
        "display": "Tomato Yellow Leaf Curl Virus", "severity": "High",
        "summary": "Viral disease spread by whiteflies; causes upward curling, yellowing and stunted growth.",
        "treatment": [
            "Remove and destroy severely infected plants - there is no cure for infected plants.",
            "Control whiteflies with yellow sticky traps, neem oil or insecticidal soap.",
            "Use reflective mulch to repel whiteflies from young plants."],
        "prevention": [
            "Plant virus-resistant tomato varieties.",
            "Use fine insect-proof nets in nurseries.",
            "Remove weeds that host whiteflies."]}),
    (["mosaic"], {
        "display": "Tomato Mosaic Virus", "severity": "High",
        "summary": "Viral disease causing mottled light/dark green patterns and distorted leaves.",
        "treatment": [
            "Remove and destroy infected plants; do not compost them.",
            "Wash hands and disinfect tools with 10% bleach or milk solution between plants.",
            "Control aphids that can help spread the virus."],
        "prevention": [
            "Use certified virus-free seed.",
            "Avoid tobacco use near plants (tobacco mosaic relative).",
            "Rotate crops and keep the area weed-free."]}),
    (["spider", "tetranychus", "mite"], {
        "display": "Two-spotted Spider Mite (Tetranychus urticae)", "severity": "Moderate",
        "summary": "Tiny sap-sucking mites cause stippling, bronzing and fine webbing on leaves.",
        "treatment": [
            "Spray leaf undersides with a strong jet of water to dislodge mites.",
            "Apply insecticidal soap, neem oil or a registered miticide as labelled.",
            "Introduce predatory mites where practical."],
        "prevention": [
            "Avoid dusty, drought-stressed conditions.",
            "Inspect leaf undersides weekly.",
            "Avoid broad-spectrum insecticides that kill natural predators."]}),
    (["early blight"], {
        "display": "Early Blight", "severity": "Moderate",
        "summary": "Fungal disease (Alternaria solani) with dark concentric-ring spots, usually on older leaves first.",
        "treatment": [
            "Remove and destroy infected lower leaves.",
            "Apply a copper-based or chlorothalonil fungicide following the product label.",
            "Water at the base of the plant, in the morning."],
        "prevention": [
            "Rotate crops (3-year gap from tomato/potato).",
            "Mulch to stop soil splash.",
            "Stake plants and space them for airflow."]}),
    (["late blight"], {
        "display": "Late Blight", "severity": "High",
        "summary": "Aggressive oomycete disease (Phytophthora infestans) producing water-soaked, greasy dark lesions.",
        "treatment": [
            "Remove and bag infected plants immediately - it spreads very fast in cool, wet weather.",
            "Apply a registered fungicide (e.g. copper or mancozeb-based) as per label.",
            "Avoid overhead irrigation."],
        "prevention": [
            "Use resistant varieties where available.",
            "Do not leave infected debris or volunteer plants in the field.",
            "Improve drainage and airflow."]}),
    (["leaf mold", "leaf mould"], {
        "display": "Leaf Mold", "severity": "Moderate",
        "summary": "Fungal disease (Passalora fulva) - pale yellow patches on the upper leaf, olive mold underneath.",
        "treatment": [
            "Reduce humidity and increase ventilation.",
            "Remove affected leaves.",
            "Apply a suitable fungicide (e.g. chlorothalonil or copper) as labelled."],
        "prevention": [
            "Keep leaves dry; avoid overhead watering.",
            "Prune to improve airflow.",
            "Use resistant varieties in greenhouses."]}),
    (["septoria"], {
        "display": "Septoria Leaf Spot", "severity": "Moderate",
        "summary": "Fungal disease with many small circular spots with dark borders and grey centres.",
        "treatment": [
            "Remove infected lower leaves.",
            "Apply a copper or chlorothalonil fungicide as per label.",
            "Avoid working among wet plants."],
        "prevention": [
            "Rotate crops and clear plant debris after harvest.",
            "Mulch and water at soil level.",
            "Stake plants for airflow."]}),
    (["target spot"], {
        "display": "Target Spot", "severity": "Moderate",
        "summary": "Fungal disease (Corynespora cassiicola) with brown spots with concentric rings and yellow halos.",
        "treatment": [
            "Remove affected leaves and improve airflow.",
            "Apply a registered fungicide (e.g. chlorothalonil, copper) as labelled.",
            "Avoid overhead irrigation."],
        "prevention": [
            "Rotate crops.",
            "Do not over-fertilise with nitrogen.",
            "Keep field free of infected debris."]}),
    (["bacterial spot", "bacterial"], {
        "display": "Bacterial Spot", "severity": "Moderate",
        "summary": "Bacterial disease (Xanthomonas) with small dark, greasy-looking spots on leaves and fruit.",
        "treatment": [
            "Remove infected leaves; avoid handling plants when wet.",
            "Apply copper-based bactericide as labelled (works best preventively).",
            "Avoid overhead watering."],
        "prevention": [
            "Use disease-free seed or transplants.",
            "Rotate crops for at least a year.",
            "Disinfect tools and stakes."]}),
    (["healthy"], {
        "display": "Healthy", "severity": "None",
        "summary": "No visible signs of disease detected on this leaf.",
        "treatment": ["No treatment required."],
        "prevention": [
            "Keep monitoring plants weekly.",
            "Water at the base and keep good airflow.",
            "Maintain balanced fertilisation."]}),
]

GENERIC = {
    "display": "Unknown condition", "severity": "Unknown",
    "summary": "No knowledge-base entry for this class.",
    "treatment": ["Consult a local agricultural extension officer."],
    "prevention": ["Monitor the crop regularly."],
}

DISCLAIMER = ("AI-assisted guidance only. Confirm with a local agricultural expert "
              "before applying any chemical treatment, and always follow product labels.")


def pretty_name(class_name: str) -> str:
    parts = class_name.split("___", 1)

    if len(parts) != 2:
        return class_name.replace("_", " ")

    crop, disease = parts
    crop = crop.replace("_", " ").replace(",", "").title()
    disease = disease.replace("_", " ").strip().title()

    return f"{crop} - {disease}"


def lookup(class_name: str) -> dict:
    parts = class_name.split("___", 1)

    if len(parts) != 2:
        return GENERIC

    crop, disease = parts
    crop = crop.lower()
    disease = disease.lower().replace("_", " ")

    if "healthy" in disease:
        return {
            "display": pretty_name(class_name),
            "severity": "None",
            "summary": "No visible signs of disease detected on this leaf.",
            "treatment": ["No disease treatment required."],
            "prevention": [
                "Monitor plants regularly.",
                "Maintain appropriate watering and nutrition.",
                "Inspect leaves periodically for changes."
            ]
        }

    norm = class_name.lower().replace("_", " ").replace("-", " ")
    for keys, entry in KB:
        if "healthy" in keys:
            continue
        if any(k in norm for k in keys):
            return {**entry, "display": pretty_name(class_name)}

    return {
        "display": pretty_name(class_name),
        "severity": "Needs review",
        "summary": (
            f"The AI model predicts {disease} "
            f"on this {crop.replace('_', ' ')} leaf. "
            "This is a screening result and requires visual confirmation."
        ),
        "treatment": [
            "Inspect additional leaves and plants for similar symptoms.",
            "Consult an agricultural expert before applying any treatment.",
            "Do not apply pesticides or fungicides based only on this prediction."
        ],
        "prevention": [
            "Monitor the crop regularly.",
            "Maintain good field hygiene and appropriate growing conditions."
        ]
    }

def gated_recommendation(class_name: str, status: str, reliability: str) -> dict:
    entry = lookup(class_name)

    if status != "accepted":
        return {
            "available": False,
            "message": "Recommendation withheld because the prediction did not pass the reliability checks."
        }

    if reliability == "High":
        return {
            "available": True,
            **entry
        }

    return {
        "available": True,
        "display": entry["display"],
        "severity": entry["severity"],
        "summary": entry["summary"],
        "treatment": [
            "Treat this prediction as preliminary.",
            "Inspect additional leaves for similar symptoms.",
            "Consult an agricultural expert before applying any treatment."
        ],
        "prevention": entry["prevention"],
        "message": "Use caution: this prediction has limited reliability."
    }
