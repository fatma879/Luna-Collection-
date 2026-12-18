const clothesWoman = [
  { key: "pyjamas", label: "Pyjamas" },
  { key: "jeans-pants", label: "Jeans and Pants" },
  { key: "sweatshirts-sweaters", label: "Sweatshirts and Sweaters" },
  { key: "joggers-leggings", label: "Joggers and Leggings" },
  { key: "tshirts-shirts", label: "T-shirts and Shirts" },
  { key: "dresses-skirts", label: "Dresses and Skirts" },
  { key: "coats-vests", label: "Coats and Vests" },
];

export const CATEGORY_TREE = {
  women: { label: "Women", subs: clothesWoman },
  men: {
    label: "Men",
    subs: [
      { key: "jeans-pants", label: "Jeans and Pants" },
      { key: "coats-vests", label: "Coats and Vests" },
      { key: "joggers-shorts", label: "Joggers and Shorts" },
      { key: "tshirts-shirts", label: "T-shirts and Shirts" },
      { key: "sweaters-sweatshirts", label: "Sweaters and Sweatshirts" },
    ],
  },
  kids: { label: "Kids", subs: clothesWoman },
  home: { label: "Home", subs: [] },
  accessories: { label: "Accessories", subs: [] },
};