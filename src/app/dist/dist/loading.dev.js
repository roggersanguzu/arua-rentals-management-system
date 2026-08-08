"use strict";

exports.__esModule = true;

var property_loader_1 = require("@/components/shared/property-loader");

function Loading() {
  return React.createElement(
    "main",
    {
      className: "route-state",
    },
    React.createElement(property_loader_1.PropertyLoader, {
      label: "Opening Arua Rental",
    }),
  );
}

exports["default"] = Loading;
