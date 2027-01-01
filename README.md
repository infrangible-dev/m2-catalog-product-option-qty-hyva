# Infrangible Catalog Product Option Qty Hyvä

Adds the quantities to the custom options on the product page of stores with a Hyvä theme, like
[Catalog Product Option Qty](https://www.infrangible.dev/modules/catalog-product-option-qty) in Luma.

## Features

- A quantity for each custom option, as a number or as a list of given quantities.
- The price of the product contains the price of the option for the selected quantity.
- The price of the selection and of one piece is shown at the option.
- The quantity can follow the quantity of the product until the shopper selects another one.
- The quantity is kept when an item of the cart is edited.

## How it works

The quantities, their settings, the cart and the orders are in the base module. This module replaces its template for the
product page, and adds the script and the styles. It works with the CSP version of the theme, too.

The setting "Qty Select2" has no effect: Hyvä shows the normal drop-down of the browser.

## Configuration

The settings are part of each custom option of a product, see the base module.

## Requirements

- Magento Open Source or Adobe Commerce 2.4.6 or newer
- PHP 8.1 or newer
- Hyvä Theme 1.3.11 or newer
- `infrangible/m2-catalog-product-option-qty` 2.0

## Installation

```bash
composer require infrangible/m2-catalog-product-option-qty-hyva
bin/magento module:enable Infrangible_CatalogProductOptionQtyHyva
bin/magento setup:upgrade
```

In production mode, also run `bin/magento setup:di:compile` and `bin/magento setup:static-content:deploy`.

Generate the styles of the Hyvä theme again afterwards (`bin/magento hyva:config:generate`, then `npm run build` in the
folder `web/tailwind` of the theme).

## License

Infrangible Catalog Product Option Qty Hyvä is licensed under the MIT License - see the LICENSE file for details.
