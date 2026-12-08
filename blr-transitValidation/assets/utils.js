// Base URL
const baseURL = "https://services3.arcgis.com/MV5wh5WkCMqlwISp/arcgis/rest/services/BLR_Validation/FeatureServer/"
export const featureURLS = {
  "ZoneLayer": "https://services3.arcgis.com/MV5wh5WkCMqlwISp/ArcGIS/rest/services/FifthForbes_ThruTrips/FeatureServer/0",
  "CBEA": baseURL + "0",
  "CUR": baseURL + "1",
  "CBEB": baseURL + "2",
  "BLR": baseURL + "3",
  "EAStops": baseURL + "4",
  "currentStops":baseURL + "5",
  "EBStops": baseURL + "6",
  "proposedStops": baseURL + "7",
  "cubeLink": "https://services3.arcgis.com/MV5wh5WkCMqlwISp/arcgis/rest/services/TDM_Validation/FeatureServer/0",
  "cubeNode": "https://services3.arcgis.com/MV5wh5WkCMqlwISp/arcgis/rest/services/TDM_Validation/FeatureServer/1"
}

const zoneOutline = { color: [0, 0, 0], width: 0.25 } // Black outline

export const boundaryRenderer = {
    type: "simple",
    symbol: {
        type: "simple-fill",
        color: [255, 255, 255, 0], // Transparent white 
        outline: zoneOutline
    }
};

// Individual route renderer
export const routeRenderer = {
    cube: {
        type: "simple",
        symbol: {
            type: "simple-line",
            color: [177, 34, 59, 0.7],
            width: 2,
            style: "solid"
        }
    },
    prt: {
        type: "simple",
        symbol: {
            type: "simple-line",
            color: [0, 0, 0, 0.7],
            width: 2,
            style: "solid"
        }
    }
}

// Route labeling
export const routeLabel = {
    cube: [
      {
        symbol: {
          type: "text",
          color: [177, 34, 59, 0.7],
          haloColor: "white",
          haloSize: 1
        },
        labelExpressionInfo: {
          expression: "$feature.Route"
        },
        maxScale: 0,
        minScale: 250000,
        deconflictionStrategy: "none"
      }
    ],
    prt: [
      {
        symbol: {
          type: "text",
          color: [0, 0, 0, 0.7],
          haloColor: "white",
          haloSize: 1
        },
        labelExpressionInfo: {
          expression: "$feature.GTFS"
        },
        maxScale: 0,
        minScale: 250000,
        deconflictionStrategy: "none"
      }
    ]
}

// Stop node renderer
export const stopRenderer = {
    cube: {
        type: "simple",
        symbol: {
            type: "simple-marker",
            color: [0, 0, 0, 0.7], // black
            size: 4,
            outline: {
                color: [255, 255, 255, 0],
                width: 0
            },
            style: "circle"
        }
    },
    prt: {
        type: "simple",
        symbol: {
            type: "simple-marker",
            color: [247, 193, 0, 0.7], // bright yellow
            size: 4,
            outline: {
                color: [255, 255, 255, 0],
                width: 0
            },
            style: "circle"
        }
    }
};

// Corridor renderer 
export const corridorRenderer = {  
  type: "unique-value",
  field: "Owner",
  uniqueValueInfos: [
    {
        "value": 11,
        "symbol": {
            "type": "simple-line",
            "color": [16, 20, 44, 0.7],
            "width": 1
        },
        "label": "Allegheny Valley"
    },
    {
        "value": 12,
        "symbol": {
            "type": "simple-line",
            "color": [12, 33, 54, 0.7],
            "width": 1
        },
        "label": "North Hills"
    },
    {
        "value": 13,
        "symbol": {
            "type": "simple-line",
            "color": [12, 46, 58, 0.7],
            "width": 1
        },
        "label": "I-279 HOV lanes"
    },
    {
        "value": 14,
        "symbol": {
            "type": "simple-line",
            "color": [14, 58, 60, 0.7],
            "width": 1
        },
        "label": "Ohio Valley"
    },
    {
        "value": 21,
        "symbol": {
            "type": "simple-line",
            "color": [17, 70, 58, 0.7],
            "width": 1
        },
        "label": "West End/Carnegie"
    },
    {
        "value": 22,
        "symbol": {
            "type": "simple-line",
            "color": [28, 82, 43, 0.7],
            "width": 1
        },
        "label": "Banksville/Greentree"
    },
    {
        "value": 23,
        "symbol": {
            "type": "simple-line",
            "color": [66, 88, 8, 0.7],
            "width": 1
        },
        "label": "South Hills Rail"
    },
    {
        "value": 24,
        "symbol": {
            "type": "simple-line",
            "color": [102, 90, 0, 0.7],
            "width": 1
        },
        "label": "Airport Area"
    },
    {
        "value": 25,
        "symbol": {
            "type": "simple-line",
            "color": [133, 89, 0, 0.7],
            "width": 1
        },
        "label": "West Liberty Ave."
    },
    {
        "value": 26,
        "symbol": {
            "type": "simple-line",
            "color": [171, 78, 0, 0.7],
            "width": 1
        },
        "label": "Mt.Wash.Hilltop"
    },
    {
        "value": 27,
        "symbol": {
            "type": "simple-line",
            "color": [223, 0, 36, 0.7],
            "width": 1
        },
        "label": "Saw Mill/S.Busway"
    },
    {
        "value": 28,
        "symbol": {
            "type": "simple-line",
            "color": [232, 0, 123, 0.7],
            "width": 1
        },
        "label": "South Side"
    },
    {
        "value": 29,
        "symbol": {
            "type": "simple-line",
            "color": [233, 0, 202, 0.7],
            "width": 1
        },
        "label": "Inclines"
    },
    {
        "value": 31,
        "symbol": {
            "type": "simple-line",
            "color": [196, 92, 255, 0.7],
            "width": 1
        },
        "label": "Second Ave."
    },
    {
        "value": 32,
        "symbol": {
            "type": "simple-line",
            "color": [154, 143, 255, 0.7],
            "width": 1
        },
        "label": "Mon.Valley Express"
    },
    {
        "value": 33,
        "symbol": {
            "type": "simple-line",
            "color": [123, 171, 255, 0.7],
            "width": 1
        },
        "label": "Homestead Local/Exp."
    },
    {
        "value": 34,
        "symbol": {
            "type": "simple-line",
            "color": [84, 195, 255, 0.7],
            "width": 1
        },
        "label": "McKeesport Local"
    },
    {
        "value": 35,
        "symbol": {
            "type": "simple-line",
            "color": [0, 217, 244, 0.7],
            "width": 1
        },
        "label": "Monroeville/E.Pgh"
    },
    {
        "value": 41,
        "symbol": {
            "type": "simple-line",
            "color": [0, 235, 219, 0.7],
            "width": 1
        },
        "label": "Fifth Ave."
    },
    {
        "value": 42,
        "symbol": {
            "type": "simple-line",
            "color": [0, 254, 172, 0.7],
            "width": 1
        },
        "label": "Forbes Ave./Sq.Hill"
    },
    {
        "value": 43,
        "symbol": {
            "type": "simple-line",
            "color": [165, 255, 117, 0.7],
            "width": 1
        },
        "label": "E.Suburb/Blvd.Allies"
    },
    {
        "value": 44,
        "symbol": {
            "type": "simple-line",
            "color": [245, 249, 0, 0.7],
            "width": 1
        },
        "label": "East Busway"
    },
    {
        "value": 45,
        "symbol": {
            "type": "simple-line",
            "color": [73, 64, 230, 0.7],
            "width": 1
        },
        "label": "Bigelow Blvd."
    },
    {
        "value": 46,
        "symbol": {
            "type": "simple-line",
            "color": [227, 64, 230, 0.7],
            "width": 1
        },
        "label": "Hill Dist./Centre Ave."
    },
    {
        "value": 47,
        "symbol": {
            "type": "simple-line",
            "color": [42, 120, 156, 0.7],
            "width": 1
        },
        "label": "Butler St./E.Liberty"
    },
    {
        "value": 48,
        "symbol": {
            "type": "simple-line",
            "color": [235, 96, 128, 0.7],
            "width": 1
        },
        "label": "Homewood/Penn/Liberty"
    },
    {
        "value": 49,
        "symbol": {
            "type": "simple-line",
            "color": [197, 179, 49, 0.7],
            "width": 1
        },
        "label": "BRT/University Lines/PRTX"
    },
    {
        "value": 51,
        "symbol": {
            "type": "simple-line",
            "color": [97, 221, 118, 0.7],
            "width": 1
        },
        "label": "PAAC- Other / Extra"
    },
    {
        "value": 61,
        "symbol": {
            "type": "simple-line",
            "color": [146, 165, 34, 0.7],
            "width": 1
        },
        "label": "Westmoreland County Transit"
    },
    {
        "value": 63,
        "symbol": {
            "type": "simple-line",
            "color": [10, 17, 45, 0.7],
            "width": 1
        },
        "label": "Beaver County Transit"
    },
    {
        "value": 64,
        "symbol": {
            "type": "simple-line",
            "color": [164, 90, 188, 0.7],
            "width": 1
        },
        "label": "Washington City Transit"
    },
    {
        "value": 65,
        "symbol": {
            "type": "simple-line",
            "color": [51, 196, 162, 0.7],
            "width": 1
        },
        "label": "Mid-Mon Valley Transit"
    },
    {
        "value": 66,
        "symbol": {
            "type": "simple-line",
            "color": [59, 81, 86, 0.7],
            "width": 1
        },
        "label": "New Castle Transit"
    },
    {
        "value": 67,
        "symbol": {
            "type": "simple-line",
            "color": [145, 209, 242, 0.7],
            "width": 1
        },
        "label": "Butler Transit"
    },
    {
        "value": 68,
        "symbol": {
            "type": "simple-line",
            "color": [75, 112, 40, 0.7],
            "width": 1
        },
        "label": "Mid-County Transit_Kittanning"
    },
    {
        "value": 69,
        "symbol": {
            "type": "simple-line",
            "color": [247, 234, 0, 0.7],
            "width": 1
        },
        "label": "Indiana County Transit"
    },
    {
        "value": 70,
        "symbol": {
            "type": "simple-line",
            "color": [30, 17, 28, 0.7],
            "width": 1
        },
        "label": "Fayette Area Coordinated Transit"
    }

]};

export const popupTemplate = {
  cube_before: {
    title: "{Route} - CBEA",
    content: [
      {
        type: "fields",
        fieldInfos: [
          {
            fieldName: "AM_Peak",
          },
          {
            fieldName: "Midday_Off_Peak",
          },
          {
            fieldName: "PM_Peak",
          },
          {
            fieldName: "Mode",
          },
          {
            fieldName: "Owner",
          },
          {
            fieldName: "Corridor_Name"
          }]
        }]
      },
 cube_stop_before: {
    title: "Node {N} - Before",
    content: [
        {
            type: "fields",
            fieldInfos: [
                {
                    fieldName: "Route_Name",
                    label: "Routes"
                }
            ]
        }
    ]
 },
 cube_after: {
    title: "{Route} - CBEB",
    content: [
      {
        type: "fields",
        fieldInfos: [
          {
            fieldName: "AM_Peak",
          },
          {
            fieldName: "Midday_Off_Peak",
          },
          {
            fieldName: "PM_Peak",
          },
          {
            fieldName: "Mode",
          },
          {
            fieldName: "Owner",
          },
          {
            fieldName: "Corridor_Name"
          }]
        }]
      },
 cube_stop_after: {
    title: "Node {N} - After",
    content: [
        {
            type: "fields",
            fieldInfos: [
                {
                    fieldName: "Route_Name",
                    label: "Routes"
                }
            ]
        }
    ]
  },
  prt_before: {
    title: "{route_short_name} - Feb. 2026",
    content: [
      {
        type: "fields",
        fieldInfos: [
          {
            fieldName: "Corridor_Name"
          }
        ]
    }]
  },
  prt_stop_before: {
    title: "{stop_name} - Feb.2026",
    content: [
        {
            type: "fields",
            fieldInfos: [
                {
                    fieldName: "stop_id",
                    label: "Stop ID"
                },
                {
                    fieldName: "stop_name",
                    label: "Stop Name"
                },
                {
                    fieldName: "routes",
                    label: "Routes"
                }
            ]
        }
    ]
  },
  prt_after: {
    title: "{route_short_name} - BLR",
    content: [
      {
        type: "fields",
        fieldInfos: [
          {
            fieldName: "Corridor_Name"
          }
        ]
    }]
  },
  prt_stop_after: {
    title: "{stop_name} - BLR",
    content: [
        {
            type: "fields",
            fieldInfos: [
                {
                    fieldName: "stop_id",
                    label: "Stop ID"
                },
                {
                    fieldName: "stop_name",
                    label: "Stop Name"
                },
                {
                    fieldName: "routes",
                    label: "Routes"
                }
            ]
        }
    ]
  }
}

export const cubeRenderer = {
  type: "unique-value",
  valueExpression: `
    var value = Text($feature.CAPCLASS);
    return Mid(value, 1, 1);
  `,
  valueExpressionTitle: "Functional Class",
  uniqueValueInfos: [
    {
    value: "1",
    symbol: {
      type: "simple-line",
      color: [228, 26, 28, 0.7], 
      width: 4
    },
    label: "Freeway"
  },
  {
    value: "2",
    symbol: {
      type: "simple-line",
      color: [255, 234, 0, 0.7], 
      width: 3
    },
    label: "Expressway"
  },
  {
    value: "3",
    symbol: {
      type: "simple-line",
      color: [51, 51, 255, 0.7], 
      width: 2
    },
    label: "Principal Arterial"
  },
  {
    value: "4",
    symbol: {
      type: "simple-line",
      color: [31, 81, 255, 0.7], 
      width: 2
    },
    label: "Other Arterial / Collector"
  },
  {
    value: "5",
    symbol: {
      type: "simple-line",
      color: [255, 0, 255, 0.7],
      width: 1
    },
    label: "Centroid Connector"
  },
  {
    value: "6",
    symbol: {
      type: "simple-line",
      color: [51, 255, 51, 0.7],
      width: 1
    },
    label: "Ramp"
  }]
}
