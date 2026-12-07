// Load resources
const [FeatureLayer, reactiveUtils, typeRendererCreator] = await $arcgis.import([
    "@arcgis/core/layers/FeatureLayer.js",
    "@arcgis/core/core/reactiveUtils.js",
    "@arcgis/core/smartMapping/renderers/type.js"
]);

import { 
  boundaryRenderer,
  corridorRenderer,
  routeRenderer,
  routeLabel,
  popupTemplate,
  featureURLS
} from "./utils.js";

// Initialize map with neutral basemap
const mapElement = document.querySelector("#map");
await mapElement.componentOnReady();
const view = mapElement.view;

// Functions to configure loading screen
const loadingScreen = document.getElementById("loading-screen");
document.getElementById("loading-status").textContent = "Loading...";

function startLoadingScreen() {
  loadingScreen.classList.remove("hidden");
}

function hideLoadingScreen() {
  loadingScreen.classList.add("hidden");
}

// Get SPC TAZ
const cubeTAZ = new FeatureLayer({
    url: featureURLS.ZoneLayer,
    id: "CUBE_Zones",
    outFields: "*",
    renderer: boundaryRenderer,
    title: "TAZ Boundary",
    popupEnabled: false,
    visible: false,
    labelingInfo: [
      {
        symbol: {
          type: "text",
          color: "black",
          haloColor: "white",
          haloSize: 1
        },
        labelExpressionInfo: {
          expression: "$feature.CUBE_ZONE"
        },
        maxScale: 0,
        minScale: 250000
      }
    ]
});
mapElement.map.add(cubeTAZ);

// Color each route a different color
async function createRouteRenderer(layer, field) {

    await layer.load();

    const result = await typeRendererCreator.createRenderer({
        layer: layer,
        view: view,
        field: field,
        numTypes: -1
    });

    return result.renderer;
}

function routeLabelColor (routeRenderer, whereVar, labelVar = whereVar) {
  const labelingInfo = routeRenderer.uniqueValueInfos.map(info => ({
    where: `${whereVar} = '${info.value}'`,
    symbol: {
        type: "text",
        color: info.symbol.color,
        haloColor: "white",
        haloSize: 1
    },
    labelExpressionInfo: {
        expression: `$feature.${labelVar}`
    },
    maxScale: 0,
    minScale: 250000
  }));
  return labelingInfo;
}

// Get networks
const CBEA = new FeatureLayer ({
  url: featureURLS.CBEA,
  id: "CBEA",
  outFields: ["*"],
  visible: false,
  title: "CUBE - Current",
  popupEnabled: true,
  popupTemplate: popupTemplate.cube_before
});
mapElement.map.add(CBEA);

const CBEB = new FeatureLayer ({
  url: featureURLS.CBEB,
  id: "CBEB",
  outFields: ["*"],
  visible: false,
  title: "CUBE - BLR",
  popupEnabled: true,
  popupTemplate: popupTemplate.cube_after
})
mapElement.map.add(CBEB);

const Current = new FeatureLayer ({
  url: featureURLS.CUR,
  id: "Current",
  outFields: ["*"],
  visible: false,
  title: "PRT - Current",
  popupEnabled: true,
  popupTemplate: popupTemplate.prt_before
})
mapElement.map.add(Current);

const Proposed = new FeatureLayer ({
  url: featureURLS.BLR,
  id: "BLR",
  outFields: ["*"],
  visible: false,
  title: "PRT - Proposed",
  popupEnabled: true,
  popupTemplate: popupTemplate.prt_after
})
mapElement.map.add(Proposed);

const routeLayers = [
    { layer: CBEA, field: "Route"},
    { layer: CBEB, field: "Route"},
    { layer: Current, field: "GTFS"},
    { layer: Proposed, field: "GTFS"}
];

// Apply corridor renderer and matching label colors
async function applyCorridorStyling() {
  await Promise.all(routeLayers.map(async item => {
        item.layer.renderer = corridorRenderer;
        item.layer.labelingInfo = routeLabelColor(corridorRenderer, "Owner", item.field);
        item.layer.labelingInfo[0].deconflictionStrategy = "static";
    }));
}

applyCorridorStyling();

// Apply route renderer and matching label colors

const renderers = {};

await Promise.all(routeLayers.map(async item => {
  renderers[item.layer.title] = await createRouteRenderer(item.layer, item.field);
}));

async function applyRouteStyling() {
    await Promise.all(routeLayers.map(async item => {
      const render = renderers[item.layer.title];
      item.layer.renderer = render;
      item.layer.labelingInfo = routeLabelColor(render, item.field);
      item.layer.labelingInfo[0].deconflictionStrategy = "none";
    }));
}

// Hide map until layers are displayed
const layers = [
  CBEA,
  CBEB,
  Current,
  Proposed
];

Promise.all(
  layers.map(layer =>
    view.whenLayerView(layer).then(layerView =>
      reactiveUtils.whenOnce(() => !layerView.updating)
    )
  )
).then(() => {
  hideLoadingScreen();
});

// Add listeners to all interactive elements

// Listener for zone boundary
const zoneSelector = document.getElementById("zoneDisplay");
zoneSelector.addEventListener("change", () => {
    cubeTAZ.visible = zoneSelector.checked;
});

// Listener for swipe component
const arcgisSwipe = document.querySelector("arcgis-swipe");
await arcgisSwipe.componentOnReady();
arcgisSwipe.view = view;

arcgisSwipe.startLayers.removeAll();
arcgisSwipe.endLayers.removeAll();

arcgisSwipe.startLayers.addMany([CBEA, Current]);
arcgisSwipe.endLayers.addMany([CBEB, Proposed]);

// Listener for network visibility
const cubeSelector = document.getElementById("cubeDisplay");
cubeSelector.addEventListener("change", () => {
    CBEA.visible = cubeSelector.checked;
    CBEB.visible = cubeSelector.checked;
});

const gtfsSelector = document.getElementById("gtfsDisplay");
gtfsSelector.addEventListener("change", () => {
    Current.visible = gtfsSelector.checked;
    Proposed.visible = gtfsSelector.checked;
});

// Add element to the corridor selector
const corridorFilter = document.getElementById("corridorFilter");
corridorRenderer.uniqueValueInfos
  .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }))
  .forEach(info => {
      const option = document.createElement("option");
      option.value = info.value;
      option.textContent = info.label;
      corridorFilter.appendChild(option);
});


// Add element to the routes selector
async function setupRouteFilter(layer, dropdownId, proposedLayer) {  
  const dropdown = document.getElementById(dropdownId);

  // Get unique route values from the layer
  const routes = new Set();    
  const result = await layer.queryFeatures({
    where: "1=1",
    outFields: ["Route"],
    returnGeometry:false
  });

  result.features.forEach(feature => {
    const route = feature.attributes["Route"];
    routes.add(route);
  })

  // Sort routes: PAAC routes first, then alphabetically/numerically
  const routesToEnd = [
    "PAACBLUE",
    "PAACRED",
    "PAACSILVER",
    "PAACMON-IN",
    "PAACDUQ-IN"
];

const sortedRoutes = Array.from(routes).sort((a, b) => {
    const routeA = String(a);
    const routeB = String(b);

    const indexA = routesToEnd.indexOf(routeA);
    const indexB = routesToEnd.indexOf(routeB);

    const isPAACA = routeA.startsWith("PAAC");
    const isPAACB = routeB.startsWith("PAAC");

    // Group 1: Other PAAC routes
    if (isPAACA && !isPAACB) return -1;
    if (!isPAACA && isPAACB) return 1;

    // Group 2: Specified PAAC routes
    if (indexA !== -1 && indexB === -1) return 1;
    if (indexA === -1 && indexB !== -1) return -1;

    // Preserve specified route order
    if (indexA !== -1 && indexB !== -1) {
        return indexA - indexB;
    }

    // Group 1 and Group 3 alphabetical/numerical sorting
    return routeA.localeCompare(routeB, undefined, { numeric: false });
});

  // Populate dropdown
  sortedRoutes.forEach(route => {
      const option = document.createElement("option");
      option.value = route;
      option.textContent = route;
      dropdown.appendChild(option);
  });

  // Apply filter when dropdown changes
  dropdown.addEventListener("change", function(e) {
      const selectedRoute = e.target.value;
      layer.definitionExpression = `Route = '${selectedRoute}'`;
      layer.renderer = routeRenderer.cube;
      layer.labelingInfo = routeLabel.cube;
      try {
        proposedLayer.definitionExpression = `Route = '${selectedRoute}'`;
        proposedLayer.renderer = routeRenderer.prt;
        proposedLayer.labelingInfo = routeLabel.prt;
      } catch {
        proposedLayer.visible = false;
      }
  });
}

setupRouteFilter(CBEA, "filterCurrent", Current);
setupRouteFilter(CBEB, "filterProposed", Proposed);

// Listener for route filtering
const routeRadio = document.getElementById("routeSelect");
const routeDiv = document.getElementById("routeFilterDisplay");
const corridorRadio = document.getElementById("corridorSelect");
const corridorDiv = document.getElementById("corridorFilterDisplay");

routeRadio.addEventListener("change", () => {
  startLoadingScreen();

  // Unhide route display
  routeDiv.style.display = routeRadio.checked ? "block" : "none";
  routeDiv.querySelectorAll("select").forEach(select => {
    select.selectedIndex = 0;
    select.dispatchEvent(new Event("change"));
  });

  // Hide corridor display
  corridorRadio.checked = !routeRadio.checked;
  corridorDiv.style.display = !routeRadio.checked ? "block" : "none";

  Promise.all(
  layers.map(layer =>
      view.whenLayerView(layer).then(layerView =>
        reactiveUtils.whenOnce(() => !layerView.updating)
      )
    )
  ).then(() => {
    hideLoadingScreen();
  });
});

corridorRadio.addEventListener("change", () => {
  startLoadingScreen();

  // Unhide route display
  corridorDiv.style.display = corridorRadio.checked ? "block" : "none";
  corridorDiv.querySelectorAll("select").forEach(select => {
    select.selectedIndex = 0;
    select.dispatchEvent(new Event("change"));
  });
  applyCorridorStyling();
  
  // Hide corridor display
  routeRadio.checked = !corridorRadio.checked;
  routeDiv.style.display = !corridorRadio.checked ? "block" : "none";
  
  Promise.all(
  layers.map(layer =>
      view.whenLayerView(layer).then(layerView =>
        reactiveUtils.whenOnce(() => !layerView.updating)
      )
    )
  ).then(() => {
    hideLoadingScreen();
  });
});

corridorFilter.addEventListener("change", (event) => {
  startLoadingScreen();
  const selectedCorridor = event.target.value;
  layers.forEach(layer => {
    if (selectedCorridor === "ALL") {
            layer.definitionExpression = null;
            applyCorridorStyling();
        } else {
            layer.definitionExpression = `Owner = ${selectedCorridor}`;
            applyRouteStyling();
        }
    });
  Promise.all(
  layers.map(layer =>
      view.whenLayerView(layer).then(layerView =>
        reactiveUtils.whenOnce(() => !layerView.updating)
      )
    )
  ).then(() => {
    hideLoadingScreen();
  });
});