/* Dog draw layouts. Metadata only; no image pixels have been edited.
 * Bounds are [left, top, right, bottom], exclusive at right/bottom.
 * bounds uses alpha > 16 (fur/shadows); opaqueBounds uses alpha > 220.
 * bodyCenterX is the median row center in the upper silhouette band
 * 12%-32% below the opaque top, avoiding long tails and side haunches.
 * It is a stable front-body/head axis, not the center of the full tail-inclusive box.
 * Each pair is contained together in [16,24,496,512], with fixed x=245.76,
 * opaque paw baseline y=490, and 2.5% lower seated visible height.
 * draw is for ctx.drawImage(image, x, y, width, height), preserving aspect ratio.
 * Mouth anchors are omitted (null): alpha does not reliably locate a dog's mouth.
 * heightCorrection is optional if the caller wants the same visible-height scale
 * for wide breeds before applying its dog.size. It is 1 for tall/compact poses.
 * Deuce intentionally retains its separate six-frame atlas and has no entry.
 * Asset audit: 132 of 132 expected PNG/WebP dog pose files exist with true alpha.
 */
window.DOG_LAYOUTS = {
  "rosie": {
    "canvasSize": 512,
    "anchorX": 245.76,
    "feetY": 490,
    "normalizedVisibleHeight": 466.0,
    "heightCorrection": 1.0,
    "sitHeightRatio": 0.975,
    "approach": {
      "path": "assets/dogs/rosie/approach.webp",
      "width": 702,
      "height": 768,
      "bounds": [
        147,
        24,
        623,
        742
      ],
      "opaqueBounds": [
        149,
        28,
        619,
        730
      ],
      "boundsCenterX": 384.0,
      "bodyCenterX": 350.25,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.637904,
      "source": {
        "path": "art-source/dogs/rosie/approach.png",
        "width": 1199,
        "height": 1312,
        "bounds": [
          251,
          41,
          1064,
          1269
        ],
        "opaqueBounds": [
          254,
          47,
          1058,
          1247
        ],
        "boundsCenterX": 656.0,
        "bodyCenterX": 599.0,
        "feetY": 1247,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.637262
      },
      "sourceFeetY": 730,
      "draw": {
        "x": 14.575156,
        "y": 8.15864,
        "width": 463.359773,
        "height": 506.923513
      },
      "scale": 0.66005666,
      "normalizedBounds": [
        111.60348,
        24.0,
        425.79045,
        497.92068
      ],
      "normalizedOpaqueBounds": [
        112.9236,
        26.64023,
        423.15023,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 26.64023,
      "normalizedHeadBand": [
        82.2434,
        174.91535
      ],
      "mouthAnchor": null
    },
    "sit": {
      "path": "assets/dogs/rosie/sit.webp",
      "width": 768,
      "height": 768,
      "bounds": [
        185,
        11,
        604,
        757
      ],
      "opaqueBounds": [
        188,
        14,
        602,
        754
      ],
      "boundsCenterX": 395.0,
      "bodyCenterX": 343.5,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.67206,
      "source": {
        "path": "art-source/dogs/rosie/sit.png",
        "width": 1254,
        "height": 1254,
        "bounds": [
          301,
          18,
          987,
          1237
        ],
        "opaqueBounds": [
          306,
          23,
          983,
          1231
        ],
        "boundsCenterX": 644.5,
        "bodyCenterX": 561.0,
        "feetY": 1231,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.672452
      },
      "sourceFeetY": 754,
      "draw": {
        "x": 35.707207,
        "y": 28.923419,
        "width": 469.637685,
        "height": 469.637685
      },
      "scale": 0.6115074,
      "normalizedBounds": [
        148.83608,
        35.65,
        405.05768,
        491.83452
      ],
      "normalizedOpaqueBounds": [
        150.6706,
        37.48452,
        403.83466,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 37.48452,
      "normalizedHeadBand": [
        91.78638,
        182.28948
      ],
      "mouthAnchor": null
    }
  },
  "peaches": {
    "canvasSize": 512,
    "anchorX": 245.76,
    "feetY": 490,
    "normalizedVisibleHeight": 466.0,
    "heightCorrection": 1.0,
    "sitHeightRatio": 0.975,
    "approach": {
      "path": "assets/dogs/peaches/approach.webp",
      "width": 705,
      "height": 768,
      "bounds": [
        112,
        42,
        608,
        722
      ],
      "opaqueBounds": [
        117,
        51,
        597,
        715
      ],
      "boundsCenterX": 357.0,
      "bodyCenterX": 347.0,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.592208,
      "source": {
        "path": "art-source/dogs/peaches/approach.png",
        "width": 1201,
        "height": 1309,
        "bounds": [
          191,
          72,
          1035,
          1231
        ],
        "opaqueBounds": [
          200,
          87,
          1017,
          1219
        ],
        "boundsCenterX": 608.5,
        "bodyCenterX": 592.5,
        "feetY": 1219,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.592139
      },
      "sourceFeetY": 715,
      "draw": {
        "x": 5.489569,
        "y": -5.081724,
        "width": 488.157504,
        "height": 531.780089
      },
      "scale": 0.69242199,
      "normalizedBounds": [
        83.04083,
        24.0,
        426.48214,
        494.84695
      ],
      "normalizedOpaqueBounds": [
        86.50294,
        30.2318,
        418.8655,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 30.2318,
      "normalizedHeadBand": [
        85.40398,
        177.35762
      ],
      "mouthAnchor": null
    },
    "sit": {
      "path": "assets/dogs/peaches/sit.webp",
      "width": 768,
      "height": 768,
      "bounds": [
        152,
        28,
        659,
        720
      ],
      "opaqueBounds": [
        155,
        37,
        648,
        717
      ],
      "boundsCenterX": 401.5,
      "bodyCenterX": 328.0,
      "alphaRange": [
        0,
        254
      ],
      "transparentFraction": 0.606098,
      "source": {
        "path": "art-source/dogs/peaches/sit.png",
        "width": 1254,
        "height": 1254,
        "bounds": [
          248,
          45,
          1076,
          1176
        ],
        "opaqueBounds": [
          253,
          61,
          1058,
          1170
        ],
        "boundsCenterX": 655.5,
        "bodyCenterX": 535.5,
        "feetY": 1170,
        "alphaRange": [
          0,
          254
        ],
        "transparentFraction": 0.606152
      },
      "sourceFeetY": 717,
      "draw": {
        "x": 29.46566,
        "y": 17.185849,
        "width": 506.445283,
        "height": 506.445283
      },
      "scale": 0.65943396,
      "normalizedBounds": [
        129.69962,
        35.65,
        464.03264,
        491.9783
      ],
      "normalizedOpaqueBounds": [
        131.67792,
        41.58491,
        456.77887,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 41.58491,
      "normalizedHeadBand": [
        95.39472,
        185.07774
      ],
      "mouthAnchor": null
    }
  },
  "biscuit": {
    "canvasSize": 512,
    "anchorX": 245.76,
    "feetY": 490,
    "normalizedVisibleHeight": 345.81589,
    "heightCorrection": 1.347538,
    "sitHeightRatio": 0.975,
    "approach": {
      "path": "assets/dogs/biscuit/approach.webp",
      "width": 768,
      "height": 768,
      "bounds": [
        105,
        40,
        643,
        709
      ],
      "opaqueBounds": [
        108,
        43,
        638,
        706
      ],
      "boundsCenterX": 373.0,
      "bodyCenterX": 253.0,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.600752,
      "source": {
        "path": "art-source/dogs/biscuit/approach.png",
        "width": 1254,
        "height": 1254,
        "bounds": [
          172,
          66,
          1050,
          1157
        ],
        "opaqueBounds": [
          176,
          71,
          1041,
          1153
        ],
        "boundsCenterX": 608.5,
        "bodyCenterX": 413.5,
        "feetY": 1153,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.600926
      },
      "sourceFeetY": 706,
      "draw": {
        "x": 114.391502,
        "y": 123.41439,
        "width": 398.77868,
        "height": 398.77868
      },
      "scale": 0.51924307,
      "normalizedBounds": [
        168.91203,
        144.18411,
        448.2648,
        491.55773
      ],
      "normalizedOpaqueBounds": [
        170.46975,
        145.74184,
        445.66858,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 145.74184,
      "normalizedHeadBand": [
        187.05282,
        255.90445
      ],
      "mouthAnchor": null
    },
    "sit": {
      "path": "assets/dogs/biscuit/sit.webp",
      "width": 768,
      "height": 702,
      "bounds": [
        103,
        29,
        687,
        671
      ],
      "opaqueBounds": [
        105,
        31,
        682,
        664
      ],
      "boundsCenterX": 393.5,
      "bodyCenterX": 227.5,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.551536,
      "source": {
        "path": "art-source/dogs/biscuit/sit.png",
        "width": 1312,
        "height": 1199,
        "bounds": [
          176,
          49,
          1174,
          1146
        ],
        "opaqueBounds": [
          178,
          53,
          1164,
          1134
        ],
        "boundsCenterX": 671.0,
        "bodyCenterX": 388.75,
        "feetY": 1134,
        "alphaRange": [
          0,
          254
        ],
        "transparentFraction": 0.551728
      },
      "sourceFeetY": 664,
      "draw": {
        "x": 124.962699,
        "y": 137.431173,
        "width": 407.79045,
        "height": 372.745959
      },
      "scale": 0.53097715,
      "normalizedBounds": [
        179.65334,
        152.82951,
        489.744,
        493.71684
      ],
      "normalizedOpaqueBounds": [
        180.7153,
        153.89146,
        487.08911,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 153.89146,
      "normalizedHeadBand": [
        194.22449,
        261.4462
      ],
      "mouthAnchor": null
    }
  },
  "noodle": {
    "canvasSize": 512,
    "anchorX": 245.76,
    "feetY": 490,
    "normalizedVisibleHeight": 300.44207,
    "heightCorrection": 1.551048,
    "sitHeightRatio": 0.975,
    "approach": {
      "path": "assets/dogs/noodle/approach.webp",
      "width": 768,
      "height": 768,
      "bounds": [
        59,
        74,
        719,
        681
      ],
      "opaqueBounds": [
        61,
        75,
        717,
        659
      ],
      "boundsCenterX": 389.0,
      "bodyCenterX": 231.75,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.64229,
      "source": {
        "path": "art-source/dogs/noodle/approach.png",
        "width": 1254,
        "height": 1254,
        "bounds": [
          97,
          121,
          1173,
          1112
        ],
        "opaqueBounds": [
          99,
          122,
          1171,
          1076
        ],
        "boundsCenterX": 635.0,
        "bodyCenterX": 378.5,
        "feetY": 1076,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.642301
      },
      "sourceFeetY": 659,
      "draw": {
        "x": 126.738717,
        "y": 151.553289,
        "width": 394.426516,
        "height": 394.426516
      },
      "scale": 0.51357619,
      "normalizedBounds": [
        157.03971,
        189.55793,
        496.0,
        501.29868
      ],
      "normalizedOpaqueBounds": [
        158.06687,
        190.0715,
        494.97285,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 190.0715,
      "normalizedHeadBand": [
        226.06292,
        286.04862
      ],
      "mouthAnchor": null
    },
    "sit": {
      "path": "assets/dogs/noodle/sit.webp",
      "width": 768,
      "height": 768,
      "bounds": [
        70,
        60,
        702,
        698
      ],
      "opaqueBounds": [
        71,
        61,
        697,
        680
      ],
      "boundsCenterX": 384.0,
      "bodyCenterX": 228.75,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.585485,
      "source": {
        "path": "art-source/dogs/noodle/sit.png",
        "width": 1254,
        "height": 1254,
        "bounds": [
          114,
          98,
          1147,
          1140
        ],
        "opaqueBounds": [
          116,
          100,
          1138,
          1111
        ],
        "boundsCenterX": 627.0,
        "bodyCenterX": 373.75,
        "feetY": 1111,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.585437
      },
      "sourceFeetY": 680,
      "draw": {
        "x": 137.682627,
        "y": 168.720816,
        "width": 362.856491,
        "height": 362.856491
      },
      "scale": 0.47246939,
      "normalizedBounds": [
        170.75548,
        197.06898,
        469.35614,
        498.50445
      ],
      "normalizedOpaqueBounds": [
        171.22795,
        197.54145,
        466.99379,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 197.54145,
      "normalizedHeadBand": [
        232.63647,
        291.12818
      ],
      "mouthAnchor": null
    }
  },
  "scout": {
    "canvasSize": 512,
    "anchorX": 245.76,
    "feetY": 490,
    "normalizedVisibleHeight": 466.0,
    "heightCorrection": 1.0,
    "sitHeightRatio": 0.975,
    "approach": {
      "path": "assets/dogs/scout/approach.webp",
      "width": 768,
      "height": 768,
      "bounds": [
        146,
        11,
        679,
        747
      ],
      "opaqueBounds": [
        149,
        19,
        669,
        738
      ],
      "boundsCenterX": 409.0,
      "bodyCenterX": 329.75,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.576547,
      "source": {
        "path": "art-source/dogs/scout/approach.png",
        "width": 1254,
        "height": 1254,
        "bounds": [
          238,
          17,
          1109,
          1219
        ],
        "opaqueBounds": [
          243,
          31,
          1091,
          1205
        ],
        "boundsCenterX": 667.0,
        "bodyCenterX": 538.5,
        "feetY": 1205,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.576936
      },
      "sourceFeetY": 738,
      "draw": {
        "x": 34.393425,
        "y": 16.949106,
        "width": 492.280605,
        "height": 492.280605
      },
      "scale": 0.64099037,
      "normalizedBounds": [
        127.97802,
        24.0,
        469.62589,
        495.76891
      ],
      "normalizedOpaqueBounds": [
        129.90099,
        29.12792,
        463.21598,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 29.12792,
      "normalizedHeadBand": [
        84.43257,
        176.60699
      ],
      "mouthAnchor": null
    },
    "sit": {
      "path": "assets/dogs/scout/sit.webp",
      "width": 768,
      "height": 768,
      "bounds": [
        173,
        10,
        667,
        737
      ],
      "opaqueBounds": [
        175,
        17,
        656,
        734
      ],
      "boundsCenterX": 415.5,
      "bodyCenterX": 312.0,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.628118,
      "source": {
        "path": "art-source/dogs/scout/sit.png",
        "width": 1254,
        "height": 1254,
        "bounds": [
          282,
          15,
          1090,
          1204
        ],
        "opaqueBounds": [
          285,
          28,
          1071,
          1198
        ],
        "boundsCenterX": 678.0,
        "bodyCenterX": 510.0,
        "feetY": 1198,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.628193
      },
      "sourceFeetY": 734,
      "draw": {
        "x": 49.962762,
        "y": 29.374448,
        "width": 481.962431,
        "height": 481.962431
      },
      "scale": 0.62755525,
      "normalizedBounds": [
        158.52982,
        35.65,
        468.54211,
        491.88267
      ],
      "normalizedOpaqueBounds": [
        159.78493,
        40.04289,
        461.63901,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 40.04289,
      "normalizedHeadBand": [
        94.03774,
        184.02916
      ],
      "mouthAnchor": null
    }
  },
  "moose": {
    "canvasSize": 512,
    "anchorX": 245.76,
    "feetY": 490,
    "normalizedVisibleHeight": 466.0,
    "heightCorrection": 1.0,
    "sitHeightRatio": 0.975,
    "approach": {
      "path": "assets/dogs/moose/approach.webp",
      "width": 768,
      "height": 768,
      "bounds": [
        159,
        13,
        680,
        743
      ],
      "opaqueBounds": [
        161,
        14,
        679,
        736
      ],
      "boundsCenterX": 420.0,
      "bodyCenterX": 368.0,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.658964,
      "source": {
        "path": "art-source/dogs/moose/approach.png",
        "width": 1254,
        "height": 1254,
        "bounds": [
          261,
          21,
          1110,
          1213
        ],
        "opaqueBounds": [
          262,
          23,
          1108,
          1202
        ],
        "boundsCenterX": 685.0,
        "bodyCenterX": 600.5,
        "feetY": 1202,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.658836
      },
      "sourceFeetY": 736,
      "draw": {
        "x": 8.570512,
        "y": 15.621024,
        "width": 495.004149,
        "height": 495.004149
      },
      "scale": 0.64453665,
      "normalizedBounds": [
        111.05184,
        24.0,
        446.85544,
        494.51176
      ],
      "normalizedOpaqueBounds": [
        112.34091,
        24.64454,
        446.2109,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 24.64454,
      "normalizedHeadBand": [
        80.48719,
        173.55828
      ],
      "mouthAnchor": null
    },
    "sit": {
      "path": "assets/dogs/moose/sit.webp",
      "width": 768,
      "height": 768,
      "bounds": [
        151,
        15,
        665,
        757
      ],
      "opaqueBounds": [
        155,
        16,
        662,
        751
      ],
      "boundsCenterX": 408.5,
      "bodyCenterX": 290.5,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.685574,
      "source": {
        "path": "art-source/dogs/moose/sit.png",
        "width": 1254,
        "height": 1254,
        "bounds": [
          247,
          24,
          1086,
          1236
        ],
        "opaqueBounds": [
          253,
          26,
          1082,
          1226
        ],
        "boundsCenterX": 667.5,
        "bodyCenterX": 475.0,
        "feetY": 1226,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.685395
      },
      "sourceFeetY": 751,
      "draw": {
        "x": 66.427561,
        "y": 26.390149,
        "width": 474.104348,
        "height": 474.104348
      },
      "scale": 0.61732337,
      "normalizedBounds": [
        159.64339,
        35.65,
        476.9476,
        493.70394
      ],
      "normalizedOpaqueBounds": [
        162.11268,
        36.26732,
        475.09563,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 36.26732,
      "normalizedHeadBand": [
        90.71524,
        181.46178
      ],
      "mouthAnchor": null
    }
  },
  "pip": {
    "canvasSize": 512,
    "anchorX": 245.76,
    "feetY": 490,
    "normalizedVisibleHeight": 466.0,
    "heightCorrection": 1.0,
    "sitHeightRatio": 0.975,
    "approach": {
      "path": "assets/dogs/pip/approach.webp",
      "width": 768,
      "height": 768,
      "bounds": [
        205,
        17,
        608,
        728
      ],
      "opaqueBounds": [
        207,
        19,
        606,
        718
      ],
      "boundsCenterX": 406.5,
      "bodyCenterX": 367.75,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.722551,
      "source": {
        "path": "art-source/dogs/pip/approach.png",
        "width": 1254,
        "height": 1254,
        "bounds": [
          335,
          28,
          993,
          1188
        ],
        "opaqueBounds": [
          338,
          31,
          989,
          1173
        ],
        "boundsCenterX": 663.5,
        "bodyCenterX": 600.5,
        "feetY": 1173,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.7224
      },
      "sourceFeetY": 718,
      "draw": {
        "x": 1.29281,
        "y": 12.699001,
        "width": 510.53923,
        "height": 510.53923
      },
      "scale": 0.66476462,
      "normalizedBounds": [
        137.56956,
        24.0,
        405.4697,
        496.64765
      ],
      "normalizedOpaqueBounds": [
        138.89909,
        25.32953,
        404.14017,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 25.32953,
      "normalizedHeadBand": [
        81.08999,
        174.02408
      ],
      "mouthAnchor": null
    },
    "sit": {
      "path": "assets/dogs/pip/sit.webp",
      "width": 768,
      "height": 768,
      "bounds": [
        164,
        15,
        601,
        757
      ],
      "opaqueBounds": [
        171,
        17,
        581,
        749
      ],
      "boundsCenterX": 376.0,
      "bodyCenterX": 348.0,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.698603,
      "source": {
        "path": "art-source/dogs/pip/sit.png",
        "width": 1254,
        "height": 1254,
        "bounds": [
          268,
          24,
          981,
          1236
        ],
        "opaqueBounds": [
          279,
          27,
          948,
          1223
        ],
        "boundsCenterX": 613.5,
        "bodyCenterX": 568.5,
        "feetY": 1223,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.698661
      },
      "sourceFeetY": 749,
      "draw": {
        "x": 30.346104,
        "y": 26.364918,
        "width": 475.396185,
        "height": 475.396185
      },
      "scale": 0.61900545,
      "normalizedBounds": [
        131.863,
        35.65,
        402.36838,
        494.95204
      ],
      "normalizedOpaqueBounds": [
        136.19604,
        36.88801,
        389.98827,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 36.88801,
      "normalizedHeadBand": [
        91.26145,
        181.88385
      ],
      "mouthAnchor": null
    }
  },
  "sunny": {
    "canvasSize": 512,
    "anchorX": 245.76,
    "feetY": 490,
    "normalizedVisibleHeight": 466.0,
    "heightCorrection": 1.0,
    "sitHeightRatio": 0.975,
    "approach": {
      "path": "assets/dogs/sunny/approach.webp",
      "width": 702,
      "height": 768,
      "bounds": [
        69,
        32,
        568,
        736
      ],
      "opaqueBounds": [
        76,
        35,
        564,
        719
      ],
      "boundsCenterX": 320.0,
      "bodyCenterX": 381.75,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.599756,
      "source": {
        "path": "art-source/dogs/sunny/approach.png",
        "width": 1199,
        "height": 1312,
        "bounds": [
          117,
          55,
          970,
          1258
        ],
        "opaqueBounds": [
          130,
          59,
          964,
          1228
        ],
        "boundsCenterX": 547.0,
        "bodyCenterX": 652.5,
        "feetY": 1228,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.599755
      },
      "sourceFeetY": 719,
      "draw": {
        "x": -13.185415,
        "y": 2.294032,
        "width": 476.174672,
        "height": 520.943231
      },
      "scale": 0.6783115,
      "normalizedBounds": [
        33.61808,
        24.0,
        372.09552,
        501.5313
      ],
      "normalizedOpaqueBounds": [
        38.36626,
        26.03493,
        369.38227,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 26.03493,
      "normalizedHeadBand": [
        81.71074,
        174.50376
      ],
      "mouthAnchor": null
    },
    "sit": {
      "path": "assets/dogs/sunny/sit.webp",
      "width": 768,
      "height": 768,
      "bounds": [
        164,
        46,
        701,
        743
      ],
      "opaqueBounds": [
        173,
        48,
        690,
        741
      ],
      "boundsCenterX": 431.5,
      "bodyCenterX": 379.0,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.632267,
      "source": {
        "path": "art-source/dogs/sunny/sit.png",
        "width": 1254,
        "height": 1254,
        "bounds": [
          267,
          74,
          1145,
          1214
        ],
        "opaqueBounds": [
          282,
          79,
          1126,
          1209
        ],
        "boundsCenterX": 704.0,
        "bodyCenterX": 619.5,
        "feetY": 1209,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.63238
      },
      "sourceFeetY": 741,
      "draw": {
        "x": -2.007842,
        "y": 5.577914,
        "width": 502.073094,
        "height": 502.073094
      },
      "scale": 0.65374101,
      "normalizedBounds": [
        105.20568,
        35.65,
        456.2646,
        491.30748
      ],
      "normalizedOpaqueBounds": [
        111.08935,
        36.95748,
        449.07345,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 36.95748,
      "normalizedHeadBand": [
        91.32258,
        181.93109
      ],
      "mouthAnchor": null
    }
  },
  "beans": {
    "canvasSize": 512,
    "anchorX": 245.76,
    "feetY": 490,
    "normalizedVisibleHeight": 466.0,
    "heightCorrection": 1.0,
    "sitHeightRatio": 0.975,
    "approach": {
      "path": "assets/dogs/beans/approach.webp",
      "width": 768,
      "height": 768,
      "bounds": [
        165,
        39,
        598,
        718
      ],
      "opaqueBounds": [
        167,
        44,
        596,
        709
      ],
      "boundsCenterX": 381.5,
      "bodyCenterX": 388.0,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.637022,
      "source": {
        "path": "art-source/dogs/beans/approach.png",
        "width": 1254,
        "height": 1254,
        "bounds": [
          269,
          64,
          977,
          1172
        ],
        "opaqueBounds": [
          273,
          71,
          974,
          1157
        ],
        "boundsCenterX": 623.5,
        "bodyCenterX": 634.0,
        "feetY": 1157,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.637416
      },
      "sourceFeetY": 709,
      "draw": {
        "x": -24.102687,
        "y": -3.125373,
        "width": 534.161194,
        "height": 534.161194
      },
      "scale": 0.69552239,
      "normalizedBounds": [
        90.65851,
        24.0,
        391.8197,
        496.2597
      ],
      "normalizedOpaqueBounds": [
        92.04955,
        27.47761,
        390.42866,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 27.47761,
      "normalizedHeadBand": [
        82.9803,
        175.48478
      ],
      "mouthAnchor": null
    },
    "sit": {
      "path": "assets/dogs/beans/sit.webp",
      "width": 768,
      "height": 768,
      "bounds": [
        156,
        46,
        610,
        721
      ],
      "opaqueBounds": [
        157,
        50,
        608,
        717
      ],
      "boundsCenterX": 382.5,
      "bodyCenterX": 337.5,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.624147,
      "source": {
        "path": "art-source/dogs/beans/sit.png",
        "width": 1254,
        "height": 1254,
        "bounds": [
          255,
          76,
          996,
          1178
        ],
        "opaqueBounds": [
          257,
          81,
          992,
          1170
        ],
        "boundsCenterX": 624.5,
        "bodyCenterX": 551.0,
        "feetY": 1170,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.6244
      },
      "sourceFeetY": 717,
      "draw": {
        "x": 17.230753,
        "y": 4.50231,
        "width": 520.030999,
        "height": 520.030999
      },
      "scale": 0.6771237,
      "normalizedBounds": [
        122.86205,
        35.65,
        430.27621,
        492.70849
      ],
      "normalizedOpaqueBounds": [
        123.53917,
        38.35849,
        428.92196,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 38.35849,
      "normalizedHeadBand": [
        92.55548,
        182.88378
      ],
      "mouthAnchor": null
    }
  },
  "dotty": {
    "canvasSize": 512,
    "anchorX": 245.76,
    "feetY": 490,
    "normalizedVisibleHeight": 466.0,
    "heightCorrection": 1.0,
    "sitHeightRatio": 0.975,
    "approach": {
      "path": "assets/dogs/dotty/approach.webp",
      "width": 702,
      "height": 768,
      "bounds": [
        143,
        31,
        620,
        740
      ],
      "opaqueBounds": [
        144,
        32,
        618,
        733
      ],
      "boundsCenterX": 381.0,
      "bodyCenterX": 325.5,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.669942,
      "source": {
        "path": "art-source/dogs/dotty/approach.png",
        "width": 1199,
        "height": 1312,
        "bounds": [
          245,
          53,
          1059,
          1265
        ],
        "opaqueBounds": [
          246,
          55,
          1056,
          1253
        ],
        "boundsCenterX": 651.0,
        "bodyCenterX": 556.25,
        "feetY": 1253,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.669162
      },
      "sourceFeetY": 733,
      "draw": {
        "x": 29.68735,
        "y": 3.421652,
        "width": 466.0,
        "height": 509.811966
      },
      "scale": 0.66381766,
      "normalizedBounds": [
        124.61328,
        24.0,
        441.2543,
        494.64672
      ],
      "normalizedOpaqueBounds": [
        125.27709,
        24.66382,
        439.92667,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 24.66382,
      "normalizedHeadBand": [
        80.50416,
        173.5714
      ],
      "mouthAnchor": null
    },
    "sit": {
      "path": "assets/dogs/dotty/sit.webp",
      "width": 768,
      "height": 768,
      "bounds": [
        162,
        17,
        630,
        740
      ],
      "opaqueBounds": [
        164,
        19,
        624,
        738
      ],
      "boundsCenterX": 394.0,
      "bodyCenterX": 316.75,
      "alphaRange": [
        0,
        255
      ],
      "transparentFraction": 0.692912,
      "source": {
        "path": "art-source/dogs/dotty/sit.png",
        "width": 1254,
        "height": 1254,
        "bounds": [
          265,
          29,
          1029,
          1209
        ],
        "opaqueBounds": [
          267,
          30,
          1020,
          1205
        ],
        "boundsCenterX": 643.5,
        "bodyCenterX": 517.5,
        "feetY": 1205,
        "alphaRange": [
          0,
          255
        ],
        "transparentFraction": 0.692027
      },
      "sourceFeetY": 738,
      "draw": {
        "x": 46.154782,
        "y": 24.937171,
        "width": 483.967822,
        "height": 483.967822
      },
      "scale": 0.63016644,
      "normalizedBounds": [
        148.24174,
        35.65,
        443.15964,
        491.26033
      ],
      "normalizedOpaqueBounds": [
        149.50208,
        36.91033,
        439.37864,
        490.0
      ],
      "normalizedBodyCenterX": 245.76,
      "normalizedFeetY": 490,
      "normalizedHeadTop": 36.91033,
      "normalizedHeadBand": [
        91.28109,
        181.89903
      ],
      "mouthAnchor": null
    }
  }
};
