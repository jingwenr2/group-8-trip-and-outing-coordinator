import brooklynPhoto from "../assets/nyc-waterfront.jpg";
import flushingPhoto from "../assets/nyc-flushing.jpg";
import metPhoto from "../assets/nyc-met.jpg";
import gardenPhoto from "../assets/nyc-garden.jpg";
import ferryPhoto from "../assets/nyc-ferry.jpg";
import chelseaPhoto from "../assets/nyc-chelsea.jpg";

export const nycOutings = [
  {
    id: "brooklyn-waterfront",
    image: brooklynPhoto,
    name: "Brooklyn waterfront walk",
    borough: "Brooklyn",
    category: "Outdoors",
    location: "Brooklyn Bridge Park, Brooklyn, NY",
    description: "Start in DUMBO, follow the waterfront and pick a spot to watch the skyline with friends.",
  },
  {
    id: "queens-food",
    image: flushingPhoto,
    name: "Flushing food crawl",
    borough: "Queens",
    category: "Food",
    location: "Main Street, Flushing, Queens, NY",
    description: "Meet near Main Street and make your way through dumplings, noodles and shared snacks.",
  },
  {
    id: "met-museum",
    image: metPhoto,
    name: "An afternoon at The Met",
    borough: "Manhattan",
    category: "Culture",
    location: "The Metropolitan Museum of Art, New York, NY",
    description: "Have everyone pick a gallery to explore, then regroup for a walk along Central Park.",
  },
  {
    id: "bronx-garden",
    image: gardenPhoto,
    name: "Botanical garden stroll",
    borough: "Bronx",
    category: "Outdoors",
    location: "New York Botanical Garden, Bronx, NY",
    description: "Take an easy walk through the garden and choose a few collections to see together.",
  },
  {
    id: "staten-island-ferry",
    image: ferryPhoto,
    name: "Harbor views by ferry",
    borough: "Staten Island",
    category: "Outdoors",
    location: "Whitehall Terminal, New York, NY",
    description: "Start in Lower Manhattan, ride the Staten Island Ferry and explore the waterfront around St. George.",
  },
  {
    id: "chelsea-market",
    image: chelseaPhoto,
    name: "Lunch at Chelsea Market",
    borough: "Manhattan",
    category: "Food",
    location: "Chelsea Market, New York, NY",
    description: "Let everyone choose a lunch spot, then meet up for a walk along the High Line.",
  },
];
