/**
 * Adds the quantities to the custom options and multiplies the prices of the options with them.
 *
 * @author      Andreas Knollmann
 * @copyright   Copyright (c) 2014-2026 Softwareentwicklung Andreas Knollmann
 * @license     http://www.opensource.org/licenses/mit-license.php MIT
 */
(function () {
    'use strict';

    /**
     * The quantity of an option.
     *
     * @typedef {Object} QtyConfig
     * @property {Boolean} sync
     * @property {Boolean} unit
     * @property {(Number|null)} value
     * @property {(Object[]|undefined)} steps
     */

    const wrapper = document.querySelector('#product-options-wrapper'),
        data = document.querySelector('[data-option-quantities]'),
        config = data ? JSON.parse(data.dataset.optionQuantities) : {},
        fields = {},
        unitPrices = {};

    if (!wrapper || !data) {
        return;
    }

    /**
     * Returns a price in the format of the store.
     *
     * @param {Number} amount
     *
     * @return {String}
     */
    function formatPrice(amount) {
        // eslint-disable-next-line infrangible/known-window-properties -- Hyvä writes it into its pages
        return window.hyva.formatPrice(amount);
    }

    /**
     * Returns the quantity of an option.
     *
     * @param {String} optionId
     *
     * @return {Number}
     */
    function getQty(optionId) {
        return Math.max(0, parseFloat(fields[optionId].value) || 0);
    }

    /**
     * Returns the price of one piece of the selected values of an option.
     *
     * @param {String} optionId
     *
     * @return {Number}
     */
    function getUnitPrice(optionId) {
        const option = wrapper.querySelector('#product-option-' + optionId),
            values = Array.from(
                option.querySelectorAll('select.product-custom-option option:checked, input:checked'),
                (field) => field.value
            ).filter(Boolean);

        if (option.querySelector('select.product-custom-option, input[type="radio"], input[type="checkbox"]')) {
            return values.reduce((sum, value) => sum + (unitPrices[optionId + '_' + value] || 0), 0);
        }

        return Array.from(option.querySelectorAll('[name^="options"]')).some(
            (field) => field !== fields[optionId] && field.type !== 'hidden' && field.value
        ) ? unitPrices[optionId] || 0 : 0;
    }

    /**
     * Shows the price of the selection and of one piece.
     *
     * @param {String} optionId
     */
    function showPrice(optionId) {
        const qty = getQty(optionId),
            unitPrice = getUnitPrice(optionId),
            row = fields[optionId].closest('.product-option-qty'),
            isShown = qty > 0 && unitPrice > 0;

        row.classList.toggle('no-qty', qty === 0);
        row.querySelector('.product-option-qty-price').textContent = isShown ?
            data.dataset.labelTotal + ' ' + formatPrice(unitPrice * qty) : '';
        row.querySelector('.product-option-qty-unit').textContent = isShown && config[optionId].unit ?
            formatPrice(unitPrice) + ' / ' + data.dataset.labelPiece : '';
    }

    /**
     * Multiplies the prices of the options, and shows them.
     */
    function update() {
        document.dispatchEvent(new CustomEvent('infrangible:option-prices-refresh'));
        Object.keys(fields).forEach(showPrice);
    }

    /**
     * Creates the field for any quantity, or the list with the given quantities.
     *
     * @param {String} optionId
     * @param {QtyConfig} optionConfig
     *
     * @return {HTMLElement}
     */
    function createField(optionId, optionConfig) {
        const field = document.createElement(optionConfig.steps ? 'select' : 'input');

        if (optionConfig.steps) {
            field.className = 'form-select';
            optionConfig.steps.forEach((step) => field.add(new Option(step.label, String(step.value))));
        } else {
            field.className = 'form-input';
            field.type = 'number';
            field.min = '0';
            field.step = 'any';
            field.required = true;
            field.value = '1';
        }

        field.name = 'options_qty[' + optionId + ']';
        field.id = 'options_qty_' + optionId;

        return field;
    }

    /**
     * Sets the quantity if the option offers it.
     *
     * @param {String} optionId
     * @param {Number} value
     *
     * @return {Boolean}
     */
    function setQty(optionId, value) {
        const steps = config[optionId].steps,
            isOffered = !steps || steps.some((step) => step.value === value);

        if (isOffered) {
            fields[optionId].value = String(value);
        }

        return isOffered;
    }

    /**
     * Uses the quantity of the product until the customer selects another one for the option.
     *
     * @param {String} optionId
     */
    function synchronize(optionId) {
        const value = config[optionId].value,
            form = document.querySelector('#product_addtocart_form'),
            qtyField = form ? form.elements.qty : null;
        let isSynchronized = value === null || !qtyField || value === parseFloat(qtyField.value);

        if (!form) {
            return;
        }

        fields[optionId].addEventListener('input', function () {
            isSynchronized = false;
        });

        // Hyvä announces every change of the quantity of the product, also the one with the data of the cart
        window.addEventListener('update-qty-' + form.elements.product.value, function (event) {
            const qty = parseFloat(event.detail);

            if (isSynchronized && qty > 0 && setQty(optionId, qty)) {
                update();
            }
        });
    }

    /**
     * Adds the quantity to an option.
     *
     * @param {String} optionId
     */
    function addQty(optionId) {
        const option = wrapper.querySelector('#product-option-' + optionId),
            optionRow = option ? option.firstElementChild || option : null,
            row = document.createElement('div'),
            label = document.createElement('label');

        if (!optionRow) {
            return;
        }

        fields[optionId] = createField(optionId, config[optionId]);
        label.htmlFor = fields[optionId].id;
        label.textContent = data.dataset.labelQty;
        row.className = 'product-option-qty';
        row.append(label, fields[optionId]);

        ['product-option-qty-unit', 'product-option-qty-price'].forEach(function (className) {
            const element = document.createElement('span');

            element.className = className;
            row.append(element);
        });

        (optionRow.lastElementChild || optionRow).append(row);

        if (config[optionId].value !== null) {
            setQty(optionId, config[optionId].value);
        }

        if (config[optionId].sync) {
            synchronize(optionId);
        }

        fields[optionId].addEventListener('input', update);
    }

    document.addEventListener('infrangible:option-prices', function (event) {
        const {prices, isBase} = event.detail;

        Object.keys(prices).forEach(function (key) {
            const optionId = key.split('_')[0];

            if (!fields[optionId]) {
                return;
            }

            if (!isBase) {
                unitPrices[key] = Number(prices[key]);
            }

            prices[key] = Number(prices[key]) * getQty(optionId);
        });
    });
    // Hyvä calculates the prices of the options when it starts and when the price of the product changes
    window.addEventListener('update-custom-option-prices', () => Object.keys(fields).forEach(showPrice));
    wrapper.addEventListener('change', () => Object.keys(fields).forEach(showPrice));
    Object.keys(config).forEach(addQty);
}());
