// Load resources
const [FeatureLayer, reactiveUtils, typeRendererCreator] = await $arcgis.import([
    "@arcgis/core/layers/FeatureLayer.js",
    "@arcgis/core/core/reactiveUtils.js",
    "@arcgis/core/smartMapping/renderers/type.js"
]);

import { 
  boundaryRenderer,
  corridorRenderer,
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

// Add element to the corridor selector
const corridorSelect = document.getElementById("corridorSelect");

corridorRenderer.uniqueValueInfos.forEach(info => {
    const option = document.createElement("option");

    option.value = info.value;
    option.textContent = info.label;

    corridorSelect.appendChild(option);
});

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
    { layer: CBEA, field: "Route" },
    { layer: CBEB, field: "Route" },
    { layer: Current, field: "route_short_name" },
    { layer: Proposed, field: "route_short_name" }
];

// Apply corridor renderer and matching label colors
async function applyCorridorStyling() {
  await Promise.all(routeLayers.map(async item => {
        item.layer.renderer = corridorRenderer;
        item.layer.labelingInfo = routeLabelColor(corridorRenderer, "Owner", item.field);
    }));
}

applyCorridorStyling();

// Apply route renderer and matching label colors
async function applyRouteStyling() {
    await Promise.all(routeLayers.map(async item => {
        const render = await createRouteRenderer(item.layer, item.field);
        item.layer.renderer = render;
        item.layer.labelingInfo = routeLabelColor(render, item.field);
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

// Clear existing layers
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

// Listener for corridor filtering
const corridorFilter = document.getElementById("corridorSelect");
corridorFilter.addEventListener("change", (event) => {
  startLoadingScreen();
  const selectedCorridor = event.target.value;
  layers.forEach(layer => {
    if (selectedCorridor === "ALL") {
            layer.definitionExpression = null;
            applyCorridorStyling();
            try {
              layer.labelingInfo[0].deconflictionStrategy = "static";
            } catch (error) {
              console.log(error.message);
            }
        } else {
            layer.definitionExpression = `Owner = ${selectedCorridor}`;
            applyRouteStyling();
            try {
              layer.labelingInfo[0].deconflictionStrategy = "none";
            } catch (error) {
              console.log(error.message);
            }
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

// Set up for route filtering

// Function to populate and apply route filters
async function setupRouteFilter(layer, routeField, dropdownId) {  
  const dropdown = document.getElementById(dropdownId);
  // Get unique route values from the layer
  const routes = new Set();    
  const result = await layer.queryFeatures({
    where: "1=1",
    outFields: [routeField],
    returnGeometry:false
  });

  result.features.forEach(feature => {
    const route = feature.attributes[routeField];
    routes.add(route);
  })

  // Populate dropdown
  routes.forEach(route => {
      const option = document.createElement("option");
      option.value = route;
      option.textContent = route;
      dropdown.appendChild(option);
  });

  // Apply filter when dropdown changes
  dropdown.addEventListener("change", function(e) {
      const selectedRoute = e.target.value;
      if (selectedRoute === "all") {
        layer.definitionExpression = null
      } else {
        layer.definitionExpression = `${routeField} = '${selectedRoute}'`
      }
      
  });

}

setupRouteFilter(CBEA, "Route", "filterCBEA");
setupRouteFilter(CBEB, "Route", "filterCBEB");
setupRouteFilter(Current, "route_short_name", "filterCurrent");
setupRouteFilter(Proposed, "route_short_name", "filterBLR");