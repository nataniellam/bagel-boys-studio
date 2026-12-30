// ---------- the menu, from the five in-store boards of November 2026. Prices in Singapore dollars. A price or photo changed in the page is kept in that browser only
const MENU = [
  {group: 'Only at one outlet', dishes: [
    {id: 'moho-jojo', name: 'Moho Jojo', price: 18, at: 'Tanjong Pagar', items: 'Pressed bagel, roasted mojo pork belly, cheddar, emmental, schug, apple mostarda'},
    {id: 'all-my-exes', name: 'All My Exes', price: 18, at: 'Novena', photo: 'dish', items: 'Smoked pulled pork, pepper jack, green mango slaw, dill pickled onion, sunny egg'},
    {id: 'what-she-ordered', name: 'What She Ordered', price: 18, at: 'Holland Village', photo: 'dish-what-she-ordered', items: 'Battered fish, cheddar, tartar sauce, sambal ijo, red onion, fried caper'},
    {id: 'boss-hogg', name: 'Boss Hogg', price: 17, at: 'Joo Chiat', photo: 'dish-boss-hogg', items: 'BBQ pulled pork, mac & cheese patty, pickled red cabbage'},
    {id: 'finding-nemo', name: 'Finding Nemo', price: 17, at: 'Punggol', photo: 'dish-finding-nemo', items: 'Fried fish of the day, sunny egg, salted egg sauce, Thai chili jam, pickled 3 chilli, mesclun'}]},
  {group: 'Richie Rich', dishes: [
    {id: 'jurassic-project', name: 'The Jurassic Project', price: 25, at: 'Tanjong Pagar', photo: 'dish-jurassic-project', items: 'Short rib pastrami, chorizo, mustard green relish, mustard slaw'},
    {id: 'hangul-stack', name: 'Hangul Stack', price: 25, at: 'Novena', items: 'Smoked galbi brisket, breaded pulled pork, double pepper jack, smoked mustard aioli, chilli jangajji, kimchi relish'},
    {id: 'what-he-ordered', name: 'What He Ordered', price: 25, at: 'Holland Village', items: 'Double Labo beef patty, smoked cheese, emmental, tomato bacon jam, boom boom sauce, dill pickled onion'},
    {id: 'east-coast-plan', name: 'East Coast Plan', price: 25, at: 'Joo Chiat', items: 'Beef skirt steak, smashed prawn, smoked garlic aioli, wing bean salad, arugula, mixed wild mushroom, truffle shroom butter'},
    {id: 'just-keep-swimming', name: 'Just Keep Swimming', price: 25, at: 'Punggol', items: 'Aburi miso tuna, mango salsa, avocado, arugula, lemon vinaigrette'}]},
  {group: 'G.O.A.T.', dishes: [
    {id: 'luxe', name: 'Luxe', price: 18, items: 'Smoked salmon, scallion cream cheese, tomato, pickled cucumber, red onion, caper, lemon vinaigrette'},
    {id: 'popeyes-fav', name: 'Popeye’s Fav.', price: 18, items: 'Smoked salmon, creamed spinach, dill pickled onion, sunny egg, lemon vinaigrette'},
    {id: '2-bac', name: '2 BAC', price: 15, items: 'House bacon, buttermilk scrambled eggs, double cheddar, smoked chipotle ketchup'},
    {id: 'avo-bv', name: 'Avo BV%', price: 17, items: 'House bacon, avocado, mesclun, tomato, dill pickled onion, sunny egg, smoked garlic aioli, balsamic glaze'},
    {id: 'sunday-best', name: 'Sunday Best', price: 17, items: 'Fennel pork patty, double cheddar, onion marmalade, smoked garlic aioli, sunny egg, hashbrown'},
    {id: 'great-suisse', name: 'The Great Suisse', price: 17, items: 'Fennel pork patty, mixed wild mushroom, emmental, spicy aioli, arugula, sautéed onion, all sorts butter'},
    {id: 'personal-best', name: 'Personal Best', price: 17, items: 'Spam, Skippy peanut butter, sunny egg, hashbrown, spicy aioli'},
    {id: 'motherclucker', name: 'Motherclucker', price: 18, items: 'Grilled sriracha chicken, smoked garlic aioli, mesclun, red onion, pickled jalapeño, sunny egg'},
    {id: 'hambush', name: 'Hambush®', price: 18, items: 'Smoked chicken ham, emmental, mixed berries jam, tomato, arugula, balsamic glaze, pesto rosso'},
    {id: 'kayago', name: 'Kayago', price: 15, items: 'Smoked chicken ham, chicken floss, TMBH kaya, smoked Kewpie mayonnaise, buttermilk scrambled eggs'},
    {id: 'mars-yard', name: 'Mars Yard', price: 19, items: 'House roast beef, jalapeño relish, horseradish cream, arugula, sautéed onion, all sorts butter'},
    {id: 'cow-king', name: 'Cow King', price: 18, items: 'House roast beef, double cheddar, jalapeño relish, smoked honey mustard, onion ring'},
    {id: 'chickies', name: 'Chickies', price: 18, items: 'Baked chicken breast, halloumi, salted walnut, smoked honey mustard, dill pickled onion, mesclun, tomato, balsamic glaze, pesto rosso'},
    {id: 'pizza-hart', name: 'Pizza Hart', price: 17, items: 'Halloumi, mozzarella stick, emmental, cheddar, pesto rosso, Heinz ketchup, honey, hashbrown'}]},
  {group: 'Superbowl', dishes: [
    {id: 'falafel-superbowl', name: 'Falafel Superbowl', price: 15, items: 'Edamame falafel, mesclun, arugula, red onion, tomato, pickled cucumber, caper, avocado'},
    {id: 'chicken-superbowl', name: 'Chicken Superbowl', price: 15, items: 'Baked chicken breast, mesclun, arugula, red onion, tomato, pickled cucumber, caper, avocado'}]},
  {group: 'Plain bagels', dishes: [
    {id: 'plain', name: 'Plain', price: 4, photo: 'dish-plain'},
    {id: 'sesame', name: 'Sesame', price: 4, photo: 'dish-sesame'},
    {id: 'all-sorts', name: 'All-sorts', price: 4, photo: 'dish-all-sorts'},
    {id: 'onion-garlic', name: 'Onion & garlic', price: 4, photo: 'dish-onion-garlic'},
    {id: 'cheddar-jalapeno', name: 'Cheddar & jalapeño', price: 4, photo: 'dish-cheddar-jalapeno'},
    {id: 'blueberry', name: 'Blueberry', price: 4, photo: 'dish-blueberry'}]}];
