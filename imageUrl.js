import goa from "./assets/goa.jpg";
import kashmir from "./assets/kashmir.jpg";
import jaipur from "./assets/jaipur.jpg";
import manali from "./assets/manali.jpg";
import kerala from "./assets/kerala.jpg";
import paris from "./assets/paris.jpg";
import bali from "./assets/bali.jpg";
import dubai from "./assets/dubai.jpg";
import tokyo from "./assets/tokyo.jpg";
import singapore from "./assets/singapore.jpg";

const BACKEND_URL = "http://localhost:5000";

const localImages = {
  Goa: goa,
  Kashmir: kashmir,
  Jaipur: jaipur,
  Manali: manali,
  Kerala: kerala,
  Paris: paris,
  Bali: bali,
  Dubai: dubai,
  Tokyo: tokyo,
  Singapore: singapore,
  "goa.jpg": goa,
  "kashmir.jpg": kashmir,
  "jaipur.jpg": jaipur,
  "manali.jpg": manali,
  "kerala.jpg": kerala,
  "paris.jpg": paris,
  "bali.jpg": bali,
  "dubai.jpg": dubai,
  "tokyo.jpg": tokyo,
  "singapore.jpg": singapore
};

function cleanName(value = "") {
  return String(value).trim().toLowerCase();
}

export function getImageUrl(image, destinationName = "") {
  // If an old destination has no image path in MongoDB,
  // use the original local destination photo by destination name.
  if (!image) {
    return localImages[destinationName] || goa;
  }

  if (
    image.startsWith("data:") ||
    image.startsWith("blob:") ||
    image.startsWith("http://") ||
    image.startsWith("https://")
  ) {
    return image;
  }

  // Support old values such as:
  // goa.jpg, /assets/goa.jpg, src/assets/goa.jpg
  const fileName = image.split("/").pop().split("?")[0];
  const localByFile = Object.keys(localImages).find(
    (key) => cleanName(key) === cleanName(fileName)
  );

  if (localByFile) {
    return localImages[localByFile];
  }

  // New uploaded photos are stored by the backend in /uploads/destinations.
  if (image.startsWith("/")) {
    return `${BACKEND_URL}${image}`;
  }

  return `${BACKEND_URL}/${image}`;
}
