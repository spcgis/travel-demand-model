// Load resources
const [FeatureLayer, reactiveUtils] = await $arcgis.import([
    "@arcgis/core/layers/FeatureLayer.js",
    "@arcgis/core/core/reactiveUtils.js"
]);

import { 
  boundaryRenderer,
  corridorRenderer,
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
    renderer: boundaryRenderer,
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

// Get networks
const CBEA = new FeatureLayer ({
  url: featureURLS.CBEA,
  id: "CBEA",
  outFields: ["*"],
  visible: false
})

const CBEB = new FeatureLayer ({
  url: featureURLS.CBEB,
  id: "CBEB",
  outFields: ["*"],
  visible: false
})

const Current = new FeatureLayer ({
  url: featureURLS.CUR,
  id: "Current",
  outFields: ["*"],
  visible: false
})

const Proposed = new FeatureLayer ({
  url: featureURLS.BLR,
  id: "BLR",
  outFields: ["*"],
  visible: false
})

// Hide map until layers are displayed
const layers = [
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

// Attach event listener to zoneSelect
// const zoneSelector = document.getElementById("zoneSelect");
// zoneSelector.addEventListener("change", async () => {
//   const zoneStat = zoneSelector.value;
//   if (zoneStat === "none") {
//     joinedLayer.visible = false;
//   } else {
//     joinedLayer.visible = true;
//     const renderer = await applyRenderer(zoneStat, joinedLayer);
//     joinedLayer.title = zoneSelector.selectedOptions[0].text;
//     joinedLayer.renderer = renderer;
//   }
// });

// Listener for CUBE selector
const cubeSelector = document.getElementById("CUBE");
cubeSelector.addEventListener("change", () => {
    document.getElementById("cubeSelect").style.display = 
        cubeSelector.checked ? "block" : "none";
    cubeLink.visible = cubeSelector.checked;
    cubeNode.visible = cubeSelector.checked;
});

const cubeScenario = document.querySelector("#cubeSelect select");

async function updateCubeDisplay() {
  const scenario = cubeScenario.value;
  const suffix = document.querySelector(
    'input[name="cubeDisplay"]:checked'
  ).value;
  const selectedVal = scenario + suffix;

  if (suffix==="_diff") {
    // Difference display
    cubeLink.renderer = createDiffRenderer(selectedVal);
    cubeLink.where = `${selectedVal} IS NOT NULL`;
    cubeLink.labelingInfo[0].labelExpressionInfo.expression = `'→ '+Text($feature.${selectedVal})+'%'`; 
    cubeLink.labelingInfo[1].labelExpressionInfo.expression = `Text($feature.${selectedVal})+'% ←'`;
    cubeLink.renderer.valueExpressionTitle = "Percent Change";
  } else {
    // Network display
    cubeLink.renderer = cubeRenderer;
    cubeLink.labelingInfo[0].labelExpressionInfo.expression = `'→ '+Text($feature.${selectedVal}, '#,###')`;
    cubeLink.labelingInfo[1].labelExpressionInfo.expression = `Text($feature.${selectedVal}, '#,###'+' ←')`;
    cubeLink.renderer.valueExpressionTitle = "Functional Class";

  }
}

cubeScenario.addEventListener("change", updateCubeDisplay);

const cubeDisplayRadios = document.querySelectorAll(
  'input[name="cubeDisplay"]'
);
cubeDisplayRadios.forEach(radio => {
    radio.addEventListener("change", updateCubeDisplay);
});

// Listener for other networks
const pennDOTSelector = document.getElementById("PennDOT");
pennDOTSelector.addEventListener("change", () => {
    pennDotLink.visible = pennDOTSelector.checked;
    pennDot_node.visible = pennDOTSelector.checked;
});

const stlSelector = document.getElementById("Streetlight");
stlSelector.addEventListener("change", () => {
    streetlight.visible = stlSelector.checked;
    streetlight_node.visible = stlSelector.checked;
});


hideLoadingScreen();