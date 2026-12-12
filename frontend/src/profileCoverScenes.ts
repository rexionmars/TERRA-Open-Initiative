import primavera from "./assets/primavera-do-leste.webp";
import amazon from "./assets/amazon-edge.webp";
import santarem from "./assets/santarem.webp";
import cerrado from "./assets/profile-cerrado.webp";

interface Scene {
  id: string;
  image: string;
  place: string;
  subject: string;
  credit: string;
  source: string;
  focus: string;
}

// The cover catalogue from TERRA Ground Truth, with the same crops and credits.
export const SCENES = [
  {
    // Sentinel Hub, "Soy Production In Brazil", 3669x1768, cropped to y 0..1690.
    id: "primavera-do-leste",
    image: primavera,
    place: "Primavera do Leste, Mato Grosso",
    subject:
      "Centre pivots and fields between strips of forest, in Sentinel-2 true " +
      "colour on 28 July 2017",
    credit:
      "Sentinel-2, 28 Jul 2017 · Contains modified Copernicus Sentinel data 2017 · " +
      "Sentinel Hub, CC BY 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Soy_Production_In_Brazil_(46200453114).jpg",
    focus: "50% 35%",
  },
  {
    // Sentinel Hub (Monja Šebela), "Amazon Rainforest", the 3840 px rendition of
    // the 13020x7700 original, cropped to y 340..1940.
    id: "amazon-edge",
    image: amazon,
    place: "Amazon forest edge, 9.4° S 52.1° W",
    subject:
      "Unbroken forest west of a river and cleared land east of it, in Sentinel-2 " +
      "true colour on 18 July 2019",
    credit:
      "Sentinel-2, 18 Jul 2019 · Contains modified Copernicus Sentinel data 2019 · " +
      "Sentinel Hub, CC BY 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Amazon_Rainforest_(50098118502).png",
    focus: "50% 50%",
  },
  {
    // NASA Earth Observatory, "From Forest to Field in Pará", 7766x7766,
    // cropped to y 777..4013.
    id: "santarem",
    image: santarem,
    place: "Santarém, Pará",
    subject:
      "The Amazon and the Tapajós meeting at Santarém, with the town, cleared " +
      "fields and forest, in Landsat 8 true colour on 23 September 2024",
    credit:
      "Landsat 8, 23 Sep 2024 · NASA Earth Observatory, Landsat data from USGS · " +
      "public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:From_Forest_to_Field_in_Par%C3%A1_(154708).jpg",
    focus: "50% 40%",
  },
  {
    // NASA, "Central Brazil Cerrado", 1301x867, cropped to y 162..704 and kept
    // at its own width: no larger rendition is published.
    id: "serra-de-caldas",
    image: cerrado,
    place: "Serra de Caldas, Goiás",
    subject:
      "The Cerrado plateau of the Serra de Caldas beside Caldas Novas and a " +
      "reservoir, in Landsat 9 true colour on 19 May 2025",
    credit: "Landsat 9, 19 May 2025 · NASA, Landsat data from USGS · public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:Central_Brazil_Cerrado_(Landsat_9,_2025-05-19).jpg",
    focus: "50% 50%",
  },
] as const satisfies readonly Scene[];
