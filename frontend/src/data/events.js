import gardenPhoto from "../assets/nyc-garden.jpg";
import metPhoto from "../assets/nyc-met.jpg";
import chelseaPhoto from "../assets/nyc-chelsea.jpg";
export const events = [
  {
    id: 1,
    photo: chelseaPhoto,
    name: "Weekend Brunch",
    date: "Nov 7, 2026",
    location: "Brooklyn, NY",
    category: "Food",
    description: "Catch up over brunch and explore Brooklyn.",
    activities: [
      {
        id: 101,
        name: "Meet for Brunch",
        time: "10:00",
        description: "Meet everyone at the restaurant.",
      },
      {
        id: 102,
        name: "Explore Brooklyn",
        time: "12:00",
        description: "Walk around and explore nearby shops.",
      },
    ],
  },
  {
    id: 2,
    photo: metPhoto,
    name: "Museum Day",
    date: "Nov 10, 2026",
    location: "Manhattan, NY",
    category: "Culture",
    description: "Spend the afternoon exploring art exhibits.",
    activities: [],
  },
  {
    id: 3,
    photo: gardenPhoto,
    name: "Park Picnic",
    date: "Nov 14, 2026",
    location: "Central Park, NY",
    category: "Outdoors",
    description: "Enjoy snacks, games, and a relaxing afternoon.",
    activities: [],
  },
];
