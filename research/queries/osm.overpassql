[out:json][timeout:180];
( way["highway"~"primary|secondary|tertiary|unclassified|track|residential|path|road|service"](50.635,4.345,50.725,4.52);
  way["waterway"](50.635,4.345,50.725,4.52);
  way["natural"~"wood|water|wetland"](50.635,4.345,50.725,4.52);
  way["landuse"~"forest|quarry|industrial|landfill"](50.635,4.345,50.725,4.52);
  way["railway"](50.635,4.345,50.725,4.52);
  way["highway"="motorway"](50.635,4.345,50.725,4.52);
);
out body geom;
