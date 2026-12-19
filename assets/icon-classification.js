/* Reviewed outline icon catalog. Each icon belongs to one section. */
(function (root) {
  const sections = {
    "地理/交通": `
      aerial-lift air-balloon ambulance anchor anchor-off automatic-gearbox backhoe bike bike-off bike-pin
      bulldozer bus bus-off bus-pin bus-stop camper car car-4wd car-crane car-crash car-door car-fan
      car-fan-1 car-fan-2 car-fan-3 car-fan-auto car-garage car-lifter car-off car-off-road car-pin
      car-suspension car-suv car-turbine caravan crane crane-off drawbar-trailer drone drone-off engine
      engine-off ferry firetruck forklift gas-station gas-station-off gas-station-pin helicopter
      helicopter-landing jetpack jetski manual-gearbox moped motorbike parachute parachute-off plane
      plane-arrival plane-departure plane-inflight plane-off plane-pin plane-tilt propeller propeller-off
      rocket rocket-off rollercoaster rollercoaster-off rv-truck sailboat sailboat-2 sailboat-off scooter
      scooter-electric segway semi-trailer ship ship-off skateboard skateboard-off sleigh speedboat
      steering-wheel steering-wheel-off submarine tank tir track tractor train trolley truck
      truck-delivery truck-delivery-pin truck-loading truck-off truck-return unicycle utility-trailer
      wheel wheelchair wheelchair-off wiper wiper-wash wrecking-ball zeppelin zeppelin-off
    `,
    "地理/地図": `
      air-traffic-control campfire compass compass-off current-location current-location-off direction
      direction-arrows direction-horizontal direction-sign direction-sign-off directions directions-off
      flag flag-2 flag-2-off flag-3 flag-bitcoin flag-bolt flag-cancel flag-check flag-code flag-cog
      flag-discount flag-dollar flag-down flag-exclamation flag-flame flag-heart flag-key flag-minus
      flag-off flag-pause flag-pin flag-plus flag-question flag-search flag-share flag-spark flag-star
      flag-up flag-x globe globe-off gps lane live-view location location-bolt location-broken
      location-cancel location-check location-code location-cog location-discount location-dollar
      location-down location-exclamation location-flame location-heart location-key location-minus
      location-off location-pause location-pin location-plus location-question location-search
      location-share location-spark location-star location-up location-x map map-2 map-bolt map-cancel
      map-check map-code map-cog map-discount map-dollar map-down map-east map-exclamation map-flame
      map-heart map-key map-lock map-minus map-north map-off map-pause map-pin map-pin-2 map-pin-bolt
      map-pin-cancel map-pin-check map-pin-code map-pin-cog map-pin-dollar map-pin-down
      map-pin-exclamation map-pin-flame map-pin-heart map-pin-key map-pin-minus map-pin-off map-pin-pause
      map-pin-pin map-pin-plus map-pin-question map-pin-search map-pin-share map-pin-spark map-pin-star
      map-pin-up map-pin-x map-pinned map-pins map-pins-off map-plus map-question map-route map-search
      map-share map-shield map-south map-spark map-star map-up map-west map-x navigation navigation-bolt
      navigation-cancel navigation-check navigation-code navigation-cog navigation-discount
      navigation-dollar navigation-down navigation-east navigation-exclamation navigation-flame
      navigation-heart navigation-key navigation-minus navigation-north navigation-off navigation-pause
      navigation-pin navigation-plus navigation-question navigation-search navigation-share
      navigation-south navigation-spark navigation-star navigation-top navigation-up navigation-west
      navigation-x parking parking-circle parking-meter parking-off parking-pin pennant pennant-2
      pennant-off pin pin-end pin-invoke pinned pinned-off radar radar-2 radar-off road road-off road-sign
      route route-2 route-alt-left route-alt-right route-off route-scan route-square route-square-2
      route-x route-x-2 sign-left sign-right target target-2 target-arrow target-off tent tent-off
      tent-pin traffic-cone traffic-cone-off traffic-lights traffic-lights-off windmill windmill-off world
      world-bolt world-cancel world-check world-code world-cog world-dollar world-down world-download
      world-exclamation world-flame world-heart world-key world-latitude world-longitude world-map
      world-map-off world-minus world-off world-pause world-pin world-plus world-question world-search
      world-share world-spark world-star world-up world-upload world-x
      pin-off route-text world-ai
    `,
    "地理/建物": `
      building building-airport building-arch building-bank building-bolt building-bridge
      building-bridge-2 building-broadcast-tower building-burj-al-arab building-cancel building-carousel
      building-castle building-check building-church building-circus building-code building-cog
      building-community building-cottage building-dollar building-down building-eiffel-tower
      building-estate building-exclamation building-factory building-factory-2 building-fortress
      building-heart building-hospital building-hospital-pin building-lighthouse building-minus
      building-monument building-mosque building-off building-pause building-pavilion building-pin
      building-plus building-question building-search building-share building-skyscraper building-stadium
      building-star building-store building-store-pin building-tunnel building-up building-warehouse
      building-wind-turbine building-x buildings door door-enter door-exit door-hanger door-off elevator
      elevator-off fence fence-off home home-2 home-bitcoin home-bolt home-cancel home-check home-cog
      home-dollar home-dot home-down home-eco home-edit home-exclamation home-flame home-hand home-heart
      home-infinity home-key home-link home-lock home-minus home-move home-off home-pin home-plus
      home-question home-ribbon home-search home-share home-shield home-signal home-spark home-star
      home-stats home-up home-x hotel-service mosque prison school school-bell school-off school-pin
      smart-home smart-home-off theater tower tower-off wall wall-off window window-off
      building-garage
    `,
    "地理/施設": `
      badge-wc escalator escalator-down escalator-up fountain fountain-off garden-cart garden-cart-off
      grave grave-2 library library-minus library-photo library-plus masks-theater masks-theater-off
      monkeybar picnic-table stairs stairs-down stairs-up toilet-paper toilet-paper-off
    `,
    "形状/図形": `
      blob blob-dashed cancel capsule capsule-horizontal category category-2 category-minus category-plus
      circle circle-asterisk circle-check circle-dashed circle-dashed-check circle-dashed-letter-a
      circle-dashed-letter-b circle-dashed-letter-c circle-dashed-letter-d circle-dashed-letter-e
      circle-dashed-letter-f circle-dashed-letter-g circle-dashed-letter-h circle-dashed-letter-i
      circle-dashed-letter-j circle-dashed-letter-k circle-dashed-letter-l circle-dashed-letter-m
      circle-dashed-letter-n circle-dashed-letter-o circle-dashed-letter-p circle-dashed-letter-q
      circle-dashed-letter-r circle-dashed-letter-s circle-dashed-letter-t circle-dashed-letter-u
      circle-dashed-letter-v circle-dashed-letter-w circle-dashed-letter-x circle-dashed-letter-y
      circle-dashed-letter-z circle-dashed-minus circle-dashed-number-0 circle-dashed-number-1
      circle-dashed-number-2 circle-dashed-number-3 circle-dashed-number-4 circle-dashed-number-5
      circle-dashed-number-6 circle-dashed-number-7 circle-dashed-number-8 circle-dashed-number-9
      circle-dashed-percentage circle-dashed-plus circle-dashed-x circle-dot circle-dotted
      circle-dotted-letter-a circle-dotted-letter-b circle-dotted-letter-c circle-dotted-letter-d
      circle-dotted-letter-e circle-dotted-letter-f circle-dotted-letter-g circle-dotted-letter-h
      circle-dotted-letter-i circle-dotted-letter-j circle-dotted-letter-k circle-dotted-letter-l
      circle-dotted-letter-m circle-dotted-letter-n circle-dotted-letter-o circle-dotted-letter-p
      circle-dotted-letter-q circle-dotted-letter-r circle-dotted-letter-s circle-dotted-letter-t
      circle-dotted-letter-u circle-dotted-letter-v circle-dotted-letter-w circle-dotted-letter-x
      circle-dotted-letter-y circle-dotted-letter-z circle-half circle-half-2 circle-half-vertical
      circle-heart circle-key circle-letter-a circle-letter-b circle-letter-c circle-letter-d
      circle-letter-e circle-letter-f circle-letter-g circle-letter-h circle-letter-i circle-letter-j
      circle-letter-k circle-letter-l circle-letter-m circle-letter-n circle-letter-o circle-letter-p
      circle-letter-q circle-letter-r circle-letter-s circle-letter-t circle-letter-u circle-letter-v
      circle-letter-w circle-letter-x circle-letter-y circle-letter-z circle-minus circle-minus-2
      circle-number-0 circle-number-1 circle-number-2 circle-number-3 circle-number-4 circle-number-5
      circle-number-6 circle-number-7 circle-number-8 circle-number-9 circle-off circle-pause
      circle-percentage circle-play circle-plus circle-plus-2 circle-plus-minus circle-rectangle
      circle-rectangle-off circle-square circle-stop circle-triangle circle-x circles circles-relation
      cone cone-2 cone-off cone-plus cube cube-3d-sphere cube-3d-sphere-off cube-off cube-plus cube-send
      cube-spark cube-unfolded cylinder cylinder-off cylinder-plus decagram diabolo diabolo-off
      diabolo-plus diamond diamond-off frustum frustum-off frustum-plus heart heart-bitcoin heart-bolt
      heart-broken heart-cancel heart-check heart-code heart-cog heart-discount heart-dollar heart-down
      heart-exclamation heart-flame heart-handshake heart-key heart-minus heart-off heart-pause heart-pin
      heart-plus heart-question heart-rate-monitor heart-search heart-share heart-spark heart-star
      heart-up heart-x hemisphere hemisphere-off hemisphere-plus hexagon hexagon-3d hexagon-asterisk
      hexagon-letter-a hexagon-letter-b hexagon-letter-c hexagon-letter-d hexagon-letter-e
      hexagon-letter-f hexagon-letter-g hexagon-letter-h hexagon-letter-i hexagon-letter-j
      hexagon-letter-k hexagon-letter-l hexagon-letter-m hexagon-letter-n hexagon-letter-o
      hexagon-letter-p hexagon-letter-q hexagon-letter-r hexagon-letter-s hexagon-letter-t
      hexagon-letter-u hexagon-letter-v hexagon-letter-w hexagon-letter-x hexagon-letter-y
      hexagon-letter-z hexagon-minus hexagon-minus-2 hexagon-number-0 hexagon-number-1 hexagon-number-2
      hexagon-number-3 hexagon-number-4 hexagon-number-5 hexagon-number-6 hexagon-number-7
      hexagon-number-8 hexagon-number-9 hexagon-off hexagon-plus hexagon-plus-2 hexagonal-prism
      hexagonal-prism-off hexagonal-prism-plus hexagonal-pyramid hexagonal-pyramid-off
      hexagonal-pyramid-plus hexagons hexagons-off icons icons-off icosahedron irregular-polyhedron
      irregular-polyhedron-off irregular-polyhedron-plus octagon octagon-minus octagon-minus-2 octagon-off
      octagon-plus octagon-plus-2 octahedron octahedron-off octahedron-plus oval oval-vertical pentagon
      pentagon-minus pentagon-number-0 pentagon-number-1 pentagon-number-2 pentagon-number-3
      pentagon-number-4 pentagon-number-5 pentagon-number-6 pentagon-number-7 pentagon-number-8
      pentagon-number-9 pentagon-off pentagon-plus pentagon-x pentagram pyramid pyramid-off pyramid-plus
      rectangle rectangle-rounded-bottom rectangle-rounded-top rectangle-vertical rectangular-prism
      rectangular-prism-off rectangular-prism-plus rosette rosette-asterisk rosette-number-0
      rosette-number-1 rosette-number-2 rosette-number-3 rosette-number-4 rosette-number-5
      rosette-number-6 rosette-number-7 rosette-number-8 rosette-number-9 shape shape-2 shape-3 shape-off
      sphere sphere-2 sphere-off sphere-plus spiral spiral-off square square-asterisk square-check
      square-dashed square-dashed-top-solid square-dashed-x square-dot square-f0 square-f1 square-f2
      square-f3 square-f4 square-f5 square-f6 square-f7 square-f8 square-f9 square-forbid square-forbid-2
      square-half square-key square-letter-a square-letter-b square-letter-c square-letter-d
      square-letter-e square-letter-f square-letter-g square-letter-h square-letter-i square-letter-j
      square-letter-k square-letter-l square-letter-m square-letter-n square-letter-o square-letter-p
      square-letter-q square-letter-r square-letter-s square-letter-t square-letter-u square-letter-v
      square-letter-w square-letter-x square-letter-y square-letter-z square-minus square-minus-2
      square-number-0 square-number-1 square-number-2 square-number-3 square-number-4 square-number-5
      square-number-6 square-number-7 square-number-8 square-number-9 square-off square-percentage
      square-plus square-plus-2 square-root square-rotated square-rotated-asterisk square-rotated-forbid
      square-rotated-forbid-2 square-rotated-off square-rounded square-rounded-check
      square-rounded-letter-a square-rounded-letter-b square-rounded-letter-c square-rounded-letter-d
      square-rounded-letter-e square-rounded-letter-f square-rounded-letter-g square-rounded-letter-h
      square-rounded-letter-i square-rounded-letter-j square-rounded-letter-k square-rounded-letter-l
      square-rounded-letter-m square-rounded-letter-n square-rounded-letter-o square-rounded-letter-p
      square-rounded-letter-q square-rounded-letter-r square-rounded-letter-s square-rounded-letter-t
      square-rounded-letter-u square-rounded-letter-v square-rounded-letter-w square-rounded-letter-x
      square-rounded-letter-y square-rounded-letter-z square-rounded-minus square-rounded-minus-2
      square-rounded-number-0 square-rounded-number-1 square-rounded-number-2 square-rounded-number-3
      square-rounded-number-4 square-rounded-number-5 square-rounded-number-6 square-rounded-number-7
      square-rounded-number-8 square-rounded-number-9 square-rounded-percentage square-rounded-plus
      square-rounded-plus-2 square-rounded-x square-toggle square-toggle-horizontal square-x squares
      squares-diagonal squares-selected triangle triangle-dashed triangle-inverted triangle-minus
      triangle-minus-2 triangle-off triangle-plus triangle-plus-2 triangle-square-circle triangles
      circles-dots
    `,
    "形状/数字": `
      number number-0 number-0-small number-1 number-1-small number-10 number-10-small number-100-small
      number-11 number-11-small number-12-small number-123 number-13-small number-14-small number-15-small
      number-16-small number-17-small number-18-small number-19-small number-2 number-2-small
      number-20-small number-21-small number-22-small number-23-small number-24-small number-25-small
      number-26-small number-27-small number-28-small number-29-small number-3 number-3-small
      number-30-small number-31-small number-32-small number-33-small number-34-small number-35-small
      number-36-small number-37-small number-38-small number-39-small number-4 number-4-small
      number-40-small number-41-small number-42-small number-43-small number-44-small number-45-small
      number-46-small number-47-small number-48-small number-49-small number-5 number-5-small
      number-50-small number-51-small number-52-small number-53-small number-54-small number-55-small
      number-56-small number-57-small number-58-small number-59-small number-6 number-6-small
      number-60-small number-61-small number-62-small number-63-small number-64-small number-65-small
      number-66-small number-67-small number-68-small number-69-small number-7 number-7-small
      number-70-small number-71-small number-72-small number-73-small number-74-small number-75-small
      number-76-small number-77-small number-78-small number-79-small number-8 number-8-small
      number-80-small number-81-small number-82-small number-83-small number-84-small number-85-small
      number-86-small number-87-small number-88-small number-89-small number-9 number-9-small
      number-90-small number-91-small number-92-small number-93-small number-94-small number-95-small
      number-96-small number-97-small number-98-small number-99-small numbers
      number-100-dots
    `,
    "形状/文字": `
      abc alpha alphabet-arabic alphabet-bangla alphabet-chinese alphabet-cyrillic alphabet-devanagari
      alphabet-ethiopic alphabet-georgian alphabet-greek alphabet-hebrew alphabet-japanese alphabet-korean
      alphabet-latin alphabet-polish alphabet-runes alphabet-thai ampersand backslash beta delta hash
      lambda letter-a letter-a-small letter-b letter-b-small letter-c letter-c-small letter-d
      letter-d-small letter-e letter-e-small letter-f letter-f-small letter-g letter-g-small letter-h
      letter-h-small letter-i letter-i-small letter-j letter-j-small letter-k letter-k-small letter-l
      letter-l-small letter-m letter-m-small letter-n letter-n-small letter-o letter-o-small letter-p
      letter-p-small letter-q letter-q-small letter-r letter-r-small letter-s letter-s-small letter-t
      letter-t-small letter-u letter-u-small letter-v letter-v-small letter-w letter-w-small letter-x
      letter-x-small letter-y letter-y-small letter-z letter-z-small omega slash tilde
    `,
    "形状/矢印": `
      arrow-autofit-content arrow-autofit-down arrow-autofit-height arrow-autofit-left arrow-autofit-right
      arrow-autofit-up arrow-autofit-width arrow-back arrow-back-up arrow-back-up-double arrow-badge-down
      arrow-badge-left arrow-badge-right arrow-badge-up arrow-bar-both arrow-bar-down arrow-bar-left
      arrow-bar-right arrow-bar-to-down arrow-bar-to-down-dashed arrow-bar-to-left
      arrow-bar-to-left-dashed arrow-bar-to-right arrow-bar-to-right-dashed arrow-bar-to-up
      arrow-bar-to-up-dashed arrow-bar-up arrow-bear-left arrow-bear-left-2 arrow-bear-right
      arrow-bear-right-2 arrow-big-down arrow-big-down-line arrow-big-down-lines arrow-big-left
      arrow-big-left-line arrow-big-left-lines arrow-big-right arrow-big-right-line arrow-big-right-lines
      arrow-big-up arrow-big-up-line arrow-big-up-lines arrow-bounce arrow-capsule arrow-curve-left
      arrow-curve-right arrow-down arrow-down-bar arrow-down-circle arrow-down-dashed arrow-down-from-arc
      arrow-down-left arrow-down-left-circle arrow-down-rhombus arrow-down-right arrow-down-right-circle
      arrow-down-square arrow-down-tail arrow-down-to-arc arrow-elbow-left arrow-elbow-right arrow-fork
      arrow-fork-triple arrow-forward arrow-forward-up arrow-forward-up-double arrow-guide arrow-iteration
      arrow-left arrow-left-bar arrow-left-circle arrow-left-dashed arrow-left-from-arc arrow-left-rhombus
      arrow-left-right arrow-left-square arrow-left-tail arrow-left-to-arc arrow-loop-left
      arrow-loop-left-2 arrow-loop-right arrow-loop-right-2 arrow-merge arrow-merge-alt-left
      arrow-merge-alt-right arrow-merge-both arrow-merge-left arrow-merge-right arrow-move-down
      arrow-move-down-x arrow-move-left arrow-move-left-x arrow-move-right arrow-move-right-x
      arrow-move-up arrow-move-up-x arrow-narrow-down arrow-narrow-down-dashed arrow-narrow-left
      arrow-narrow-left-dashed arrow-narrow-right arrow-narrow-right-dashed arrow-narrow-up
      arrow-narrow-up-dashed arrow-ramp-left arrow-ramp-left-2 arrow-ramp-left-3 arrow-ramp-right
      arrow-ramp-right-2 arrow-ramp-right-3 arrow-right arrow-right-bar arrow-right-circle
      arrow-right-dashed arrow-right-from-arc arrow-right-rhombus arrow-right-square arrow-right-tail
      arrow-right-to-arc arrow-rotary-first-left arrow-rotary-first-right arrow-rotary-last-left
      arrow-rotary-last-right arrow-rotary-left arrow-rotary-right arrow-rotary-straight
      arrow-roundabout-left arrow-roundabout-right arrow-sharp-turn-left arrow-sharp-turn-right arrow-up
      arrow-up-bar arrow-up-circle arrow-up-dashed arrow-up-from-arc arrow-up-left arrow-up-left-circle
      arrow-up-rhombus arrow-up-right arrow-up-right-circle arrow-up-square arrow-up-tail arrow-up-to-arc
      arrow-wave-left-down arrow-wave-left-up arrow-wave-right-down arrow-wave-right-up arrow-zig-zag
      arrows-cross arrows-diagonal arrows-diagonal-2 arrows-diagonal-minimize arrows-diagonal-minimize-2
      arrows-diff arrows-double-ne-sw arrows-double-nw-se arrows-double-se-nw arrows-double-sw-ne
      arrows-down arrows-down-up arrows-exchange arrows-exchange-2 arrows-horizontal arrows-join
      arrows-join-2 arrows-left arrows-left-down arrows-left-right arrows-maximize arrows-minimize
      arrows-move arrows-move-horizontal arrows-move-vertical arrows-random arrows-right arrows-right-down
      arrows-right-left arrows-shuffle arrows-shuffle-2 arrows-sort arrows-split arrows-split-2
      arrows-transfer-down arrows-transfer-up arrows-transfer-up-down arrows-up arrows-up-down
      arrows-up-left arrows-up-right arrows-vertical caret-down caret-left caret-left-right caret-right
      caret-up caret-up-down chevron-compact-down chevron-compact-left chevron-compact-right
      chevron-compact-up chevron-down chevron-down-left chevron-down-right chevron-left chevron-left-pipe
      chevron-right chevron-right-pipe chevron-up chevron-up-left chevron-up-right chevrons-down
      chevrons-down-left chevrons-down-right chevrons-left chevrons-right chevrons-up chevrons-up-left
      chevrons-up-right circle-arrow-down circle-arrow-down-left circle-arrow-down-right circle-arrow-left
      circle-arrow-right circle-arrow-up circle-arrow-up-left circle-arrow-up-right circle-caret-down
      circle-caret-left circle-caret-right circle-caret-up circle-chevron-down circle-chevron-left
      circle-chevron-right circle-chevron-up circle-chevrons-down circle-chevrons-left
      circle-chevrons-right circle-chevrons-up circle-open-arrow-down circle-open-arrow-left
      circle-open-arrow-right circle-open-arrow-up corner-down-left corner-down-left-double
      corner-down-right corner-down-right-double corner-left-down corner-left-down-double corner-left-up
      corner-left-up-double corner-right-down corner-right-down-double corner-right-up
      corner-right-up-double corner-up-left corner-up-left-double corner-up-right corner-up-right-double
      download download-off fold fold-down fold-up login login-2 logout logout-2 loop refresh
      refresh-alert refresh-dot refresh-off reload ripple-down ripple-up rotate rotate-2 rotate-360
      rotate-3d rotate-clockwise rotate-clockwise-2 rotate-dot rotate-rectangle s-turn-down s-turn-left
      s-turn-right s-turn-up select selector square-arrow-down square-arrow-left square-arrow-right
      square-arrow-up square-chevron-down square-chevron-left square-chevron-right square-chevron-up
      square-chevrons-down square-chevrons-left square-chevrons-right square-chevrons-up
      square-rounded-arrow-down square-rounded-arrow-left square-rounded-arrow-right
      square-rounded-arrow-up square-rounded-chevron-down square-rounded-chevron-left
      square-rounded-chevron-right square-rounded-chevron-up square-rounded-chevrons-down
      square-rounded-chevrons-left square-rounded-chevrons-right square-rounded-chevrons-up step-into
      step-out swipe-down swipe-left swipe-right swipe-up switch switch-2 switch-3 switch-horizontal
      switch-vertical transition-bottom transition-left transition-right transition-top u-turn-left
      u-turn-right upload
      selector-off
    `,
    "情報/グラフ": `
      chart-arcs chart-arcs-3 chart-area chart-area-line chart-arrows chart-arrows-vertical chart-bar
      chart-bar-off chart-bar-popular chart-bubble chart-candle chart-circles chart-cohort chart-column
      chart-covariate chart-donut chart-donut-2 chart-donut-3 chart-donut-4 chart-dots chart-dots-2
      chart-dots-3 chart-funnel chart-gantt chart-grid-dots chart-histogram chart-infographic chart-line
      chart-pie chart-pie-2 chart-pie-3 chart-pie-4 chart-pie-off chart-ppf chart-radar chart-sankey
      chart-scatter chart-scatter-3d chart-treemap graph graph-off trending-down trending-down-2
      trending-down-3 trending-up trending-up-2 trending-up-3 trending-up-down
      gaussian-distribution triangular-distribution uniform-distribution
    `,
    "情報/データベース": `
      column-insert-left column-insert-right column-remove database database-bolt database-cancel
      database-check database-code database-cog database-dollar database-down database-edit
      database-exclamation database-export database-heart database-import database-leak database-minus
      database-off database-pause database-pin database-plus database-question database-search
      database-share database-smile database-star database-up database-x relation-many-to-many
      relation-one-to-many relation-one-to-one row-insert-bottom row-insert-top row-remove schema
      schema-off table table-alias table-bolt table-cancel table-check table-code table-cog table-column
      table-dashed table-dollar table-down table-exclamation table-export table-heart table-import
      table-minus table-off table-options table-pause table-pin table-plus table-question table-row
      table-search table-share table-shortcut table-spark table-star table-up table-x
      database-ai table-ai
    `,
    "情報/ネットワーク": `
      access-point access-point-off antenna antenna-bars-1 antenna-bars-2 antenna-bars-3 antenna-bars-4
      antenna-bars-5 antenna-bars-off antenna-off bluetooth bluetooth-connected bluetooth-off bluetooth-x
      broadcast broadcast-off cell-signal-1 cell-signal-2 cell-signal-3 cell-signal-4 cell-signal-5
      cell-signal-off cloud-bitcoin cloud-cancel cloud-check cloud-code cloud-cog cloud-computing
      cloud-data-connection cloud-dollar cloud-down cloud-download cloud-exclamation cloud-flame
      cloud-heart cloud-key cloud-lock cloud-lock-open cloud-minus cloud-network cloud-pause cloud-pin
      cloud-plus cloud-question cloud-search cloud-share cloud-spark cloud-star cloud-up cloud-upload
      cloud-x connection error-404 error-404-off http-connect http-connect-off http-delete http-delete-off
      http-get http-get-off http-head http-head-off http-options http-options-off http-patch
      http-patch-off http-post http-post-off http-put http-put-off http-que http-que-off http-trace
      http-trace-off load-balancer mobiledata mobiledata-off network network-off nfc nfc-off protocol
      router router-off server server-2 server-bolt server-cog server-off server-spark serverless
      signal-2g signal-3g signal-4g signal-4g-plus signal-5g signal-6g signal-e signal-g signal-h
      signal-h-plus signal-lte wifi wifi-0 wifi-1 wifi-2 wifi-off world-www
      self-hosting
    `,
    "情報/バージョン管理": `
      git-branch git-branch-check git-branch-deleted git-branch-x git-cherry-pick git-commit git-compare
      git-fork git-merge git-merge-ai git-merge-queue git-pull-request git-pull-request-closed
      git-pull-request-closed-ai git-pull-request-conflict git-pull-request-draft
      git-pull-request-draft-ai git-pull-request-locked git-pull-request-locked-ai
      git-pull-request-unlisted
    `,
    "情報/ファイル": `
      bmp csv device-floppy gif html jpg json pdf png sql svg toml txt zip
    `,
    "情報/入力": `
      alt backspace barcode barcode-off click command command-off device-remote dialpad dialpad-off
      input-ai input-check input-search input-spark input-x keyboard keyboard-hide keyboard-off
      keyboard-show option pointer pointer-2 pointer-bolt pointer-cancel pointer-check pointer-code
      pointer-cog pointer-collaboration pointer-collaboration-2 pointer-dollar pointer-down
      pointer-exclamation pointer-flame pointer-heart pointer-key pointer-minus pointer-off pointer-pause
      pointer-pin pointer-plus pointer-question pointer-search pointer-share pointer-spark pointer-star
      pointer-up pointer-x qrcode qrcode-off remote-control space space-off
      barcode-bars qr-code-frame
    `,
    "情報/操作": `
      adjustments adjustments-alt adjustments-bolt adjustments-cancel adjustments-check adjustments-code
      adjustments-cog adjustments-dollar adjustments-down adjustments-exclamation adjustments-flame
      adjustments-heart adjustments-horizontal adjustments-key adjustments-minus adjustments-off
      adjustments-pause adjustments-pin adjustments-plus adjustments-question adjustments-search
      adjustments-share adjustments-spark adjustments-star adjustments-up adjustments-x affiliate analyze
      analyze-off automation blocks checkbox checklist clear-all credits crosshair curly-loop cursor-off
      deselect details details-off dots dots-circle-horizontal dots-diagonal dots-diagonal-2 dots-vertical
      exchange exchange-off filters grip-horizontal grip-vertical label label-important label-off loader
      loader-2 loader-3 loader-4 loader-quarter marquee marquee-2 marquee-off new-section object-scan
      outbound point point-off progress progress-alert progress-bolt progress-check progress-down
      progress-help progress-x reduce-motion reorder replace replace-off replace-user restore scan
      scan-cube scan-eye scan-letter-a scan-letter-t scan-position scan-traces select-all settings
      settings-2 settings-ai settings-automation settings-bolt settings-cancel settings-check
      settings-code settings-cog settings-dollar settings-down settings-exclamation settings-flame
      settings-heart settings-key settings-minus settings-off settings-pause settings-pin settings-plus
      settings-question settings-search settings-share settings-spark settings-star settings-up settings-x
      slashes spaces spy spy-off status-change steam subtask swipe text-scan-2 text-scan-ai toggle-left
      toggle-right transfer transfer-in transfer-out transfer-vertical vip vip-2 vip-off vs
    `,
    "情報/文書": `
      archive archive-off archive-restore article article-off book book-2 book-clone book-download
      book-off book-upload bookmark bookmark-ai bookmark-bolt bookmark-cancel bookmark-check bookmark-code
      bookmark-cog bookmark-dollar bookmark-down bookmark-edit bookmark-exclamation bookmark-heart
      bookmark-minus bookmark-off bookmark-pause bookmark-pin bookmark-plus bookmark-question
      bookmark-search bookmark-share bookmark-star bookmark-up bookmark-x bookmarks bookmarks-off books
      books-off chalkboard chalkboard-off chalkboard-teacher clipboard clipboard-check clipboard-copy
      clipboard-data clipboard-heart clipboard-list clipboard-off clipboard-plus clipboard-search
      clipboard-smile clipboard-text clipboard-typography clipboard-x contract file file-3d file-ai
      file-alert file-analytics file-arrow-left file-arrow-right file-barcode file-bitcoin file-broken
      file-certificate file-chart file-check file-code file-code-2 file-cv file-database file-delta
      file-description file-diff file-digit file-dislike file-dollar file-dots file-download file-euro
      file-excel file-export file-function file-horizontal file-import file-infinity file-info
      file-invoice file-isr file-lambda file-like file-lock file-minus file-music file-neutral file-off
      file-orientation file-pencil file-percent file-phone file-plus file-power file-report file-rss
      file-sad file-scissors file-search file-settings file-shredder file-signal file-smile file-spark
      file-spreadsheet file-stack file-star file-symlink file-text file-text-ai file-text-bolt
      file-text-cancel file-text-check file-text-code file-text-cog file-text-dollar file-text-down
      file-text-exclamation file-text-heart file-text-minus file-text-pause file-text-pin file-text-plus
      file-text-question file-text-search file-text-share file-text-shield file-text-spark file-text-star
      file-text-up file-text-x file-time file-type-bmp file-type-css file-type-csv file-type-doc
      file-type-docx file-type-html file-type-jpg file-type-js file-type-jsx file-type-pdf file-type-php
      file-type-png file-type-ppt file-type-rs file-type-sql file-type-svg file-type-ts file-type-tsx
      file-type-txt file-type-vue file-type-xls file-type-xml file-type-zip file-typography file-unknown
      file-upload file-vector file-word file-x file-zip files files-off folder folder-ai
      folder-arrow-right folder-bolt folder-cancel folder-check folder-code folder-cog folder-dollar
      folder-down folder-exclamation folder-flame folder-heart folder-key folder-lock folder-minus
      folder-off folder-open folder-pause folder-pin folder-plus folder-question folder-root folder-search
      folder-share folder-spark folder-sparkle folder-star folder-stats folder-symlink folder-up
      folder-user folder-x folders folders-off news news-off note note-off notebook notebook-off notes
      notes-off page-break paperclip presentation presentation-analytics presentation-off report
      report-analytics report-medical report-money report-off report-search rubber-stamp rubber-stamp-off
      script script-minus script-plus script-x
      book-ai file-eye notes-ai
    `,
    "情報/検索": `
      filter filter-2 filter-2-bolt filter-2-cancel filter-2-check filter-2-code filter-2-cog
      filter-2-discount filter-2-dollar filter-2-down filter-2-edit filter-2-exclamation filter-2-flame
      filter-2-key filter-2-minus filter-2-pause filter-2-pin filter-2-plus filter-2-question
      filter-2-search filter-2-share filter-2-spark filter-2-up filter-2-x filter-bolt filter-cancel
      filter-check filter-code filter-cog filter-discount filter-dollar filter-down filter-edit
      filter-exclamation filter-flame filter-heart filter-key filter-minus filter-off filter-pause
      filter-pin filter-plus filter-question filter-search filter-share filter-spark filter-star filter-up
      filter-x search search-off view-360 view-360-arrow view-360-number view-360-off zoom zoom-cancel
      zoom-check zoom-code zoom-exclamation zoom-in zoom-in-area zoom-money zoom-out zoom-out-area
      zoom-pan zoom-question zoom-replace zoom-reset zoom-scan
    `,
    "情報/構造": `
      binary-tree binary-tree-2 hierarchy hierarchy-2 hierarchy-3 hierarchy-off sitemap sitemap-minus
      sitemap-off sitemap-plus topology-bus topology-complex topology-full topology-full-hierarchy
      topology-ring topology-ring-2 topology-ring-3 topology-star topology-star-2 topology-star-3
      topology-star-ring topology-star-ring-2 topology-star-ring-3
    `,
    "情報/画面": `
      app-window app-window-bottom app-window-bottom-left app-window-bottom-right app-window-center
      browser browser-check browser-maximize browser-minus browser-off browser-plus browser-share
      browser-x dashboard dashboard-off image-in-picture layout layout-2 layout-align-bottom
      layout-align-center layout-align-left layout-align-middle layout-align-right layout-align-top
      layout-board layout-board-split layout-bottombar layout-bottombar-collapse layout-bottombar-expand
      layout-bottombar-inactive layout-cards layout-collage layout-columns layout-dashboard
      layout-distribute-horizontal layout-distribute-vertical layout-grid layout-grid-add
      layout-grid-remove layout-kanban layout-list layout-navbar layout-navbar-collapse
      layout-navbar-expand layout-navbar-inactive layout-off layout-rows layout-sidebar
      layout-sidebar-inactive layout-sidebar-left-collapse layout-sidebar-left-expand layout-sidebar-right
      layout-sidebar-right-collapse layout-sidebar-right-expand layout-sidebar-right-inactive maximize
      maximize-off menu menu-2 menu-3 menu-4 menu-deep menu-order minimize picture-in-picture
      picture-in-picture-off picture-in-picture-on picture-in-picture-top screen-share screen-share-off
      tab-close tabs tooltip viewport-narrow viewport-short viewport-tall viewport-wide wallpaper
      wallpaper-off window-maximize window-minimize
    `,
    "情報/端末": `
      cardboards cardboards-off device-analytics device-desktop device-desktop-analytics
      device-desktop-bolt device-desktop-cancel device-desktop-check device-desktop-code
      device-desktop-cog device-desktop-dollar device-desktop-down device-desktop-exclamation
      device-desktop-flame device-desktop-heart device-desktop-key device-desktop-minus device-desktop-off
      device-desktop-pause device-desktop-pin device-desktop-plus device-desktop-question
      device-desktop-search device-desktop-share device-desktop-spark device-desktop-star
      device-desktop-up device-desktop-x device-laptop device-laptop-off device-mobile device-mobile-bolt
      device-mobile-cancel device-mobile-charging device-mobile-check device-mobile-code device-mobile-cog
      device-mobile-dollar device-mobile-down device-mobile-exclamation device-mobile-flame
      device-mobile-heart device-mobile-key device-mobile-message device-mobile-minus device-mobile-off
      device-mobile-pause device-mobile-pin device-mobile-plus device-mobile-question
      device-mobile-rotated device-mobile-search device-mobile-share device-mobile-spark
      device-mobile-star device-mobile-up device-mobile-vibration device-mobile-x device-screen
      device-tablet device-tablet-bolt device-tablet-cancel device-tablet-check device-tablet-code
      device-tablet-cog device-tablet-dollar device-tablet-down device-tablet-exclamation
      device-tablet-flame device-tablet-heart device-tablet-key device-tablet-minus device-tablet-off
      device-tablet-pause device-tablet-pin device-tablet-plus device-tablet-question device-tablet-search
      device-tablet-share device-tablet-spark device-tablet-star device-tablet-up device-tablet-x
      device-unknown device-workstation devices devices-2 devices-bolt devices-cancel devices-check
      devices-code devices-cog devices-dollar devices-down devices-exclamation devices-flame devices-heart
      devices-key devices-minus devices-off devices-pause devices-pc devices-pc-off devices-pin
      devices-plus devices-question devices-search devices-share devices-spark devices-star devices-up
      devices-x dual-screen mouse mouse-2 mouse-off printer printer-off
    `,
    "情報/認証": `
      auth-2fa face-id face-id-error fingerprint fingerprint-off fingerprint-scan firewall-check
      firewall-flame lock-access lock-access-off lock-password password password-fingerprint
      password-mobile-phone password-user sandbox secret-phrases
    `,
    "情報/通信": `
      address-book address-book-off at at-off bubble bubble-minus bubble-plus bubble-tea bubble-text
      bubble-x device-landline-phone email-stamp external-link external-link-off inbox inbox-off link
      link-bolt link-cancel link-check link-code link-cog link-dollar link-down link-exclamation
      link-heart link-minus link-off link-pause link-pin link-plus link-question link-search link-share
      link-star link-up link-x mail mail-ai mail-bitcoin mail-bolt mail-cancel mail-check mail-code
      mail-cog mail-dollar mail-down mail-exclamation mail-fast mail-flame mail-forward mail-heart
      mail-key mail-minus mail-off mail-opened mail-pause mail-pin mail-plus mail-question mail-search
      mail-share mail-spark mail-star mail-up mail-x mailbox mailbox-off message message-2 message-2-ai
      message-2-bolt message-2-cancel message-2-check message-2-code message-2-cog message-2-dollar
      message-2-down message-2-exclamation message-2-flame message-2-heart message-2-key message-2-minus
      message-2-off message-2-pause message-2-pin message-2-plus message-2-question message-2-search
      message-2-share message-2-spark message-2-sparkle message-2-star message-2-up message-2-x message-ai
      message-bolt message-cancel message-chatbot message-check message-circle message-circle-bolt
      message-circle-cancel message-circle-check message-circle-code message-circle-cog
      message-circle-dollar message-circle-down message-circle-exclamation message-circle-flame
      message-circle-heart message-circle-key message-circle-minus message-circle-off message-circle-pause
      message-circle-pin message-circle-plus message-circle-question message-circle-search
      message-circle-share message-circle-spark message-circle-star message-circle-up message-circle-user
      message-circle-x message-code message-cog message-dollar message-dots message-down
      message-exclamation message-flame message-forward message-heart message-key message-language
      message-minus message-off message-pause message-pin message-plus message-question message-reply
      message-report message-search message-share message-spark message-sparkle message-star message-up
      message-user message-x messages messages-off phone phone-call phone-calling phone-check phone-done
      phone-end phone-incoming phone-off phone-outgoing phone-pause phone-pin phone-plus phone-ringing
      phone-spark phone-x record-mail record-mail-off rss send send-2 send-off share share-2 share-3
      share-off social social-off unlink
    `,
    "情報/通知": `
      alert-circle alert-circle-off alert-hexagon alert-hexagon-off alert-octagon alert-small
      alert-small-off alert-square alert-square-rounded alert-square-rounded-off alert-triangle
      alert-triangle-off ban bell bell-bolt bell-cancel bell-check bell-code bell-cog bell-dollar
      bell-down bell-exclamation bell-flame bell-heart bell-key bell-minus bell-off bell-pause bell-pin
      bell-plus bell-question bell-ringing bell-ringing-2 bell-school bell-search bell-share bell-spark
      bell-star bell-up bell-x bell-z biohazard biohazard-off check checks exclamation-circle
      exclamation-mark exclamation-mark-off forbid forbid-2 help help-circle help-hexagon help-octagon
      help-off help-small help-square help-square-rounded help-triangle info-circle info-hexagon
      info-octagon info-small info-square info-square-rounded info-triangle notification notification-off
      question-mark radioactive radioactive-off urgent x x-mark x-power-y
    `,
    "情報/開発": `
      a-b a-b-2 a-b-off ai ai-agent ai-agents ai-gateway api api-app api-app-off api-book api-off apps
      apps-off assembly assembly-off asset binary binary-off bot-id bug bug-off canary code code-ai
      code-asterisk code-circle code-circle-2 code-dots code-minus code-off code-plus code-variable
      code-variable-minus code-variable-plus codeblock image-generation logs mcp microfrontends middleware
      model-ai packages pipeline play-bug play-bugs prompt queue-pop-in queue-pop-out sdk seo source-code
      terminal terminal-2 thinking-high thinking-low thinking-medium versions versions-off webhook
      webhook-off zero-config zsh
      terminal-ai
    `,
    "生命/人物": `
      friends friends-off gender-agender gender-androgyne gender-bigender gender-demiboy gender-demigirl
      gender-epicene gender-female gender-femme gender-genderfluid gender-genderless gender-genderqueer
      gender-hermaphrodite gender-intergender gender-male gender-neutrois gender-third gender-transgender
      gender-travesti man user user-bitcoin user-bolt user-cancel user-check user-circle user-code
      user-cog user-dollar user-down user-edit user-exclamation user-flame user-heart user-hexagon
      user-key user-minus user-off user-pause user-pentagon user-pin user-plus user-question user-scan
      user-screen user-search user-share user-shield user-spark user-square user-square-rounded user-star
      user-up user-x users users-bolt users-cancel users-check users-code users-cog users-dollar
      users-down users-exclamation users-group users-heart users-minus users-pause users-pin users-plus
      users-question users-search users-share users-star users-up users-x woman
      user-ai users-ai
    `,
    "生命/動物": `
      alien bat butterfly cat deer dog dog-bowl dragon fish fish-bone fish-christianity fish-off horse
      horse-toy paw paw-off pig pig-money pig-off snail spider
    `,
    "生命/表情": `
      mood-angry mood-annoyed mood-annoyed-2 mood-bitcoin mood-boy mood-check mood-cog mood-confused
      mood-crazy-happy mood-cry mood-dollar mood-edit mood-empty mood-happy mood-heart mood-kid
      mood-look-down mood-look-left mood-look-right mood-look-up mood-minus mood-nerd mood-nervous
      mood-neutral mood-off mood-pin mood-plus mood-puzzled mood-sad mood-sad-2 mood-sad-dizzy
      mood-sad-squint mood-search mood-share mood-sick mood-silence mood-sing mood-smile mood-smile-beam
      mood-smile-dizzy mood-spark mood-surprised mood-tongue mood-tongue-wink mood-tongue-wink-2
      mood-unamused mood-up mood-wink mood-wink-2 mood-wrrr mood-x mood-xd poo xd zzz zzz-off
    `,
    "生命/身体": `
      bone bone-off brain brain-ai brain-circuit ear ear-off ear-scan eye eye-bitcoin eye-bolt eye-cancel
      eye-check eye-closed eye-code eye-cog eye-discount eye-dollar eye-dotted eye-down eye-edit
      eye-exclamation eye-flame eye-heart eye-key eye-minus eye-off eye-pause eye-pin eye-plus
      eye-question eye-search eye-share eye-spark eye-star eye-table eye-up eye-x footsteps moustache
      skull
      eye-file
    `,
    "生命/身振り": `
      hand-click hand-click-off hand-finger hand-finger-down hand-finger-left hand-finger-off
      hand-finger-right hand-grab hand-little-finger hand-love-you hand-middle-finger hand-move hand-off
      hand-ring-finger hand-sanitizer hand-stop hand-three-fingers hand-two-fingers pray thumb-down
      thumb-down-off thumb-up thumb-up-off
    `,
    "生活/ゲーム": `
      cards chess chess-bishop chess-king chess-knight chess-queen chess-rook clubs diamonds dice dice-1
      dice-2 dice-3 dice-4 dice-5 dice-6 fidget-spinner ghost ghost-2 ghost-3 ghost-off go-game hearts
      hearts-off joker lego lego-off meeple pacman play-card play-card-1 play-card-10 play-card-2
      play-card-3 play-card-4 play-card-5 play-card-6 play-card-7 play-card-8 play-card-9 play-card-a
      play-card-j play-card-k play-card-off play-card-q play-card-star pokeball pokeball-off poker-chip
      pumpkin-scary puzzle puzzle-2 puzzle-off robot robot-face robot-off roulette spade tic-tac
      treasure-chest ufo ufo-off
      robot-ai robot-user
    `,
    "生活/スポーツ": `
      acrobatic ball-american-football ball-american-football-off ball-baseball ball-basketball
      ball-bowling ball-football ball-football-off ball-tennis ball-volleyball barbell barbell-off bowling
      cliff-jumping cricket curling dumbbell exercise-ball golf golf-off gymnastics hula-hoop ice-skating
      jump-rope karate kayak olympic-torch olympics olympics-off ping-pong play-basketball play-football
      play-handball play-volleyball pool pool-off rings roller-skating rugby run run-sprint scoreboard
      scuba-diving scuba-diving-tank scuba-mask scuba-mask-off skateboarding ski-jumping snowboarding
      soccer-field sport-billiard stretching stretching-2 swimming tournament treadmill trekking walk
      waterpolo yoga
      muscle-bicep
    `,
    "生活/住まい": `
      air-conditioning air-conditioning-disabled armchair armchair-2 armchair-2-off armchair-off bath
      bath-off bed bed-flat bed-off bed-pin blender chair-director desk fridge fridge-off ironing
      ironing-1 ironing-2 ironing-3 ironing-off ironing-steam ironing-steam-off lawn-mower microwave
      microwave-off pillow rocking-chair shredder sofa sofa-off vacuum-cleaner
      faucet
    `,
    "生活/日時": `
      alarm alarm-average alarm-minus alarm-off alarm-plus alarm-snooze calendar calendar-bolt
      calendar-cancel calendar-check calendar-clock calendar-code calendar-cog calendar-dollar
      calendar-dot calendar-down calendar-due calendar-event calendar-exclamation calendar-flame
      calendar-heart calendar-key calendar-minus calendar-month calendar-off calendar-pause calendar-pin
      calendar-plus calendar-question calendar-repeat calendar-sad calendar-search calendar-share
      calendar-smile calendar-spark calendar-star calendar-stats calendar-time calendar-up calendar-user
      calendar-week calendar-x clock clock-12 clock-2 clock-24 clock-bitcoin clock-bolt clock-cancel
      clock-check clock-code clock-cog clock-dollar clock-down clock-edit clock-exclamation clock-flame
      clock-heart clock-hour-1 clock-hour-10 clock-hour-11 clock-hour-12 clock-hour-2 clock-hour-3
      clock-hour-4 clock-hour-5 clock-hour-6 clock-hour-7 clock-hour-8 clock-hour-9 clock-key clock-minus
      clock-off clock-pause clock-pin clock-play clock-plus clock-question clock-record clock-search
      clock-share clock-shield clock-spark clock-star clock-stop clock-up clock-x device-watch
      device-watch-bolt device-watch-cancel device-watch-check device-watch-code device-watch-cog
      device-watch-dollar device-watch-down device-watch-exclamation device-watch-flame device-watch-heart
      device-watch-key device-watch-minus device-watch-off device-watch-pause device-watch-pin
      device-watch-plus device-watch-question device-watch-search device-watch-share device-watch-spark
      device-watch-star device-watch-stats device-watch-stats-2 device-watch-up device-watch-x history
      history-off history-toggle hourglass hourglass-empty hourglass-high hourglass-low hourglass-off
      hours-12 hours-24 stopwatch time-duration-0 time-duration-10 time-duration-15 time-duration-30
      time-duration-45 time-duration-5 time-duration-60 time-duration-90 time-duration-off timeline
      timeline-event timeline-event-exclamation timeline-event-minus timeline-event-plus
      timeline-event-text timeline-event-x timezone
      calendar-ai
    `,
    "生活/日用品": `
      baby-bottle baby-carriage diaper recycle recycle-off trash trash-off trash-x
    `,
    "生活/武具": `
      archery-arrow axe bomb bow helmet helmet-off shield shield-bolt shield-cancel shield-check
      shield-checkered shield-chevron shield-code shield-cog shield-dollar shield-down shield-exclamation
      shield-flame shield-half shield-heart shield-key shield-lock shield-minus shield-off shield-pause
      shield-pin shield-plus shield-question shield-search shield-share shield-spark shield-star shield-up
      shield-x sword sword-off swords trident
    `,
    "生活/衣類": `
      bleach bleach-chlorine bleach-no-chlorine bleach-off clothes-rack clothes-rack-off eyeglass
      eyeglass-2 eyeglass-off flip-flops hanger hanger-2 hanger-off jacket shirt shirt-off shirt-sport
      shoe shoe-off sock sunglasses tie wash wash-dry wash-dry-1 wash-dry-2 wash-dry-3 wash-dry-a
      wash-dry-dip wash-dry-f wash-dry-flat wash-dry-hang wash-dry-off wash-dry-p wash-dry-shade
      wash-dry-w wash-dryclean wash-dryclean-off wash-eco wash-gentle wash-hand wash-machine wash-off
      wash-press wash-temperature-1 wash-temperature-2 wash-temperature-3 wash-temperature-4
      wash-temperature-5 wash-temperature-6 wash-tumble-dry wash-tumble-off
    `,
    "生活/買い物": `
      basket basket-bolt basket-cancel basket-check basket-code basket-cog basket-discount basket-dollar
      basket-down basket-exclamation basket-flame basket-heart basket-key basket-minus basket-off
      basket-pause basket-pin basket-plus basket-question basket-search basket-share basket-spark
      basket-star basket-up basket-x discount discount-off gift gift-card gift-off package package-export
      package-import package-off package-pin paper-bag paper-bag-off perfume shopping-bag
      shopping-bag-bolt shopping-bag-cancel shopping-bag-check shopping-bag-code shopping-bag-cog
      shopping-bag-discount shopping-bag-dollar shopping-bag-down shopping-bag-edit
      shopping-bag-exclamation shopping-bag-heart shopping-bag-minus shopping-bag-pause shopping-bag-pin
      shopping-bag-plus shopping-bag-question shopping-bag-search shopping-bag-share shopping-bag-star
      shopping-bag-up shopping-bag-x shopping-cart shopping-cart-bolt shopping-cart-cancel
      shopping-cart-check shopping-cart-code shopping-cart-cog shopping-cart-copy shopping-cart-discount
      shopping-cart-dollar shopping-cart-down shopping-cart-exclamation shopping-cart-flame
      shopping-cart-heart shopping-cart-key shopping-cart-minus shopping-cart-off shopping-cart-pause
      shopping-cart-pin shopping-cart-plus shopping-cart-question shopping-cart-search shopping-cart-share
      shopping-cart-spark shopping-cart-star shopping-cart-up shopping-cart-x tag tag-bolt tag-cancel
      tag-check tag-code tag-cog tag-dollar tag-down tag-exclamation tag-heart tag-minus tag-off tag-pause
      tag-pin tag-plus tag-question tag-search tag-share tag-star tag-starred tag-up tag-x tags
      tags-chevron-down tags-chevron-left tags-chevron-right tags-chevron-up tags-off ticket ticket-off
      gift-open
    `,
    "生活/道具": `
      backpack backpack-off barrel barrel-off barrier-block barrier-block-off binoculars blade bolt
      bolt-off briefcase briefcase-2 briefcase-off briefcase-pin bulb bulb-off candle chisel coffin
      container container-off fish-hook fish-hook-off flame flame-off gauge gauge-off hammer hammer-drill
      hammer-off horseshoe ladder ladder-off lamp lamp-2 lamp-off lighter luggage luggage-off matchstick
      needle needle-thread plunger razor razor-electric ruler ruler-2 ruler-2-off ruler-3 ruler-measure
      ruler-measure-2 ruler-off scale scale-off scale-outline scale-outline-off scissors scissors-off
      shovel shovel-pitchforks tool tools tools-off trowel weight yarn
    `,
    "生活/錠前": `
      key key-off lock lock-bitcoin lock-bolt lock-cancel lock-check lock-code lock-cog lock-dollar
      lock-down lock-exclamation lock-flame lock-heart lock-key lock-minus lock-off lock-open lock-open-2
      lock-open-off lock-pause lock-pin lock-plus lock-question lock-search lock-share lock-spark
      lock-square lock-square-rounded lock-star lock-up lock-x vault
      rotate-key
    `,
    "生活/防災": `
      alarm-smoke emergency-bed fire-extinguisher fire-hydrant fire-hydrant-off first-aid-kit
      first-aid-kit-off lifebuoy lifebuoy-off sos
    `,
    "生活/飲食": `
      apple avocado baguette banana beer beer-off bottle bottle-off bowl bowl-chopsticks bowl-spoon bread
      bread-off bubble-tea-2 burger cake cake-off cake-roll candy candy-off carambola carrot carrot-off
      cheese chef-hat chef-hat-off cherry chocolate coffee coffee-off coffee-pin cooker cookie cookie-man
      cookie-off cup cup-off dumpling egg egg-cracked egg-fried egg-off eggs glass glass-champagne
      glass-cocktail glass-full glass-gin glass-off grape grill grill-fork grill-off grill-spatula
      ice-cream ice-cream-2 ice-cream-off ladle lemon lemon-2 lollipop lollipop-off meat meat-off melon
      michelin-bib-gourmand michelin-star michelin-star-green milk milk-off milkshake mug mug-off mushroom
      mushroom-off nut pepper pepper-off pizza pizza-off salad salt sausage soup soup-off teapot
      tools-kitchen tools-kitchen-2 tools-kitchen-2-off tools-kitchen-2-pin tools-kitchen-3
      tools-kitchen-off wheat wheat-off whisk
    `,
    "社会/区分": `
      explicit explicit-off rating-12-plus rating-14-plus rating-16-plus rating-18-plus rating-21-plus xxx
    `,
    "社会/文化": `
      ankh balloon balloon-off bible christmas-ball confetti confetti-off confucius cross cross-off crown
      crown-off crystal-ball jewish-star mars menorah om peace torii venus yin-yang
    `,
    "社会/権利": `
      badge-tm ce ce-off copyleft copyleft-off copyright copyright-off creative-commons
      creative-commons-by creative-commons-nc creative-commons-nd creative-commons-off creative-commons-sa
      creative-commons-zero free-rights gavel license license-off no-copyright no-creative-commons
      no-derivatives premium-rights registered reserved-line servicemark trademark
    `,
    "社会/表彰": `
      award award-off laurel-wreath laurel-wreath-1 laurel-wreath-2 laurel-wreath-3 medal medal-2
      military-award podium podium-off rosette-discount rosette-discount-check rosette-discount-check-off
      rosette-discount-off trophy trophy-off
    `,
    "社会/証明": `
      certificate certificate-2 certificate-2-off certificate-off e-passport id id-badge id-badge-2
      id-badge-off id-off
    `,
    "社会/金融": `
      businessplan cash cash-banknote cash-banknote-bolt cash-banknote-cancel cash-banknote-check
      cash-banknote-code cash-banknote-cog cash-banknote-dollar cash-banknote-down cash-banknote-edit
      cash-banknote-exclamation cash-banknote-heart cash-banknote-minus cash-banknote-move
      cash-banknote-move-back cash-banknote-off cash-banknote-pause cash-banknote-pin cash-banknote-plus
      cash-banknote-question cash-banknote-search cash-banknote-share cash-banknote-star cash-banknote-up
      cash-banknote-x cash-bolt cash-cancel cash-check cash-code cash-cog cash-coin cash-dollar cash-down
      cash-edit cash-exclamation cash-heart cash-minus cash-move cash-move-back cash-off cash-pause
      cash-pin cash-plus cash-question cash-register cash-search cash-share cash-star cash-up cash-x coin
      coin-bitcoin coin-euro coin-monero coin-off coin-pound coin-rupee coin-taka coin-yen coin-yuan coins
      credit-card credit-card-hand credit-card-off credit-card-pay credit-card-refund currency
      currency-afghani currency-bahraini currency-baht currency-bitcoin currency-cent currency-dinar
      currency-dirham currency-dogecoin currency-dollar currency-dollar-australian currency-dollar-brunei
      currency-dollar-canadian currency-dollar-guyanese currency-dollar-off currency-dollar-singapore
      currency-dollar-zimbabwean currency-dong currency-dram currency-ethereum currency-euro
      currency-euro-off currency-florin currency-forint currency-frank currency-guarani currency-hryvnia
      currency-husd currency-iranian-rial currency-kip currency-krone-czech currency-krone-danish
      currency-krone-swedish currency-lari currency-leu currency-lira currency-litecoin currency-lyd
      currency-manat currency-monero currency-naira currency-nano currency-off currency-paanga
      currency-peso currency-pound currency-pound-off currency-quetzal currency-real currency-renminbi
      currency-ripple currency-riyal currency-ruble currency-rufiyaa currency-rupee
      currency-rupee-nepalese currency-shekel currency-solana currency-som currency-taka currency-tenge
      currency-tether currency-tugrik currency-won currency-xrp currency-yen currency-yen-off
      currency-yuan currency-zcash currency-zloty invoice moneybag moneybag-edit moneybag-heart
      moneybag-minus moneybag-move moneybag-move-back moneybag-plus paywall receipt receipt-2
      receipt-bitcoin receipt-dollar receipt-euro receipt-off receipt-pound receipt-refund receipt-rupee
      receipt-tax receipt-yen receipt-yuan taiwan-dollar tax tax-euro tax-pound tip-jar tip-jar-euro
      tip-jar-pound transaction-bitcoin transaction-dollar transaction-euro transaction-pound
      transaction-rupee transaction-yen transaction-yuan wallet wallet-off
    `,
    "社会/階級": `
      badge badge-off badges badges-off military-rank
    `,
    "科学/医療": `
      accessible accessible-off activity activity-heartbeat bandage bandage-off blind body-scan braille
      cane checkup-list crutches crutches-off deaf dental dental-broken dental-off device-heart-monitor
      disabled disabled-2 disabled-off empathize empathize-off face-mask face-mask-off fall
      health-recognition heartbeat hospital hospital-circle lungs lungs-off massage medical-cross
      medical-cross-circle medical-cross-off medicine-syrup nurse old physiotherapist pill pill-off pills
      prescription ribbon-health smoking smoking-no stethoscope stethoscope-off vaccine vaccine-bottle
      vaccine-bottle-off vaccine-off virus virus-off virus-search
    `,
    "科学/天文": `
      comet galaxy meteor meteor-off moon moon-2 moon-off moon-stars north-star orbit orbit-vertical
      orbits planet planet-off satellite satellite-off star star-half star-off stars stars-off telescope
      telescope-off universe zodiac-aquarius zodiac-aries zodiac-cancer zodiac-capricorn zodiac-gemini
      zodiac-leo zodiac-libra zodiac-pisces zodiac-sagittarius zodiac-scorpio zodiac-taurus zodiac-virgo
      conjunction jupiter lunar-node mercury neptune opposition pluto saturn uranus
    `,
    "科学/天気": `
      cloud cloud-bolt cloud-fog cloud-off cloud-rain cloud-snow cloud-storm flare flood haze haze-moon
      mist mist-off rainbow rainbow-off snowflake snowflake-off snowflake-sun snowman storm storm-off sun
      sun-electricity sun-high sun-low sun-moon sun-off sun-wind sunrise sunset sunset-2 temperature
      temperature-celsius temperature-fahrenheit temperature-minus temperature-off temperature-plus
      temperature-snow temperature-sun tornado umbrella umbrella-2 umbrella-closed umbrella-closed-2
      umbrella-off uv-index whirl wind wind-electricity wind-off windsock
      sun-arrow-up
    `,
    "科学/数学": `
      abacus abacus-off angle axis-x axis-y braces braces-off brackets brackets-angle brackets-angle-off
      brackets-contain brackets-contain-end brackets-contain-start brackets-off calculator calculator-off
      congruent-to decimal dimensions divide equal equal-double equal-not function function-off geometry
      infinity infinity-2 infinity-off logic-and logic-buffer logic-nand logic-nor logic-not logic-or
      logic-xnor logic-xor math math-1-divide-2 math-1-divide-3 math-avg math-cos math-ctg
      math-equal-greater math-equal-lower math-function math-function-off math-function-y math-greater
      math-integral math-integral-x math-integrals math-lower math-max math-max-min math-min math-not
      math-off math-pi math-pi-divide-2 math-sec math-sin math-symbols math-tg math-x-divide-2
      math-x-divide-y math-x-divide-y-2 math-x-floor-divide-y math-x-minus-x math-x-minus-y math-x-plus-x
      math-x-plus-y math-xy math-y-minus-y math-y-plus-y matrix meter-cube meter-square minus
      minus-vertical multiplier-0-5x multiplier-1-5x multiplier-1x multiplier-2x parentheses
      parentheses-off percentage percentage-0 percentage-10 percentage-100 percentage-20 percentage-25
      percentage-30 percentage-33 percentage-40 percentage-50 percentage-60 percentage-66 percentage-70
      percentage-75 percentage-80 percentage-90 plus plus-equal plus-minus square-root-2 sum sum-off
      tallymark-1 tallymark-2 tallymark-3 tallymark-4 tallymarks variable variable-minus variable-off
      variable-plus
      braces-if
    `,
    "科学/研究": `
      atom atom-2 atom-off dna dna-2 dna-2-off dna-off flask flask-2 flask-2-off flask-off lens-concave
      lens-convex magnet magnet-off microscope microscope-off pendulum prism prism-light prism-off
      prism-plus test-pipe test-pipe-2 test-pipe-off thermometer wave-saw-tool wave-sine wave-square
      waves-electricity
    `,
    "科学/自然": `
      acorn beach beach-bag beach-off cactus cactus-off cannabis christmas-tree christmas-tree-off clover
      clover-2 drop-circle droplets feather feather-off flower flower-off growth iceberg leaf leaf-2
      leaf-maple leaf-off mountain mountain-off plant plant-2 plant-2-off plant-off ripple ripple-off
      seedling seedling-off tree trees twig volcano wood
    `,
    "科学/電子部品": `
      circuit-ammeter circuit-battery circuit-bulb circuit-capacitor circuit-capacitor-polarized
      circuit-cell circuit-cell-plus circuit-changeover circuit-diode circuit-diode-zener circuit-ground
      circuit-ground-digital circuit-inductor circuit-motor circuit-pushbutton circuit-resistor
      circuit-switch-closed circuit-switch-open circuit-voltmeter cpu cpu-2 cpu-off device-sd-card
      device-sim device-sim-1 device-sim-2 device-sim-3 device-usb gpu gpu-2 memory usb
      circuit-antenna circuit-breaker circuit-buzzer circuit-capacitor-variable circuit-crystal
      circuit-diode-schottky circuit-fuse circuit-galvanometer circuit-generator circuit-ground-chassis
      circuit-heater circuit-inductor-core circuit-junction circuit-led circuit-microphone
      circuit-mosfet-n circuit-mosfet-p circuit-ohmmeter circuit-opamp circuit-oscilloscope
      circuit-photodiode circuit-photoresistor circuit-potentiometer circuit-pushbutton-nc circuit-relay
      circuit-resistor-iec circuit-resistor-variable circuit-source-ac circuit-source-current
      circuit-source-dc circuit-speaker circuit-switch-dpst circuit-terminal circuit-thermistor
      circuit-thyristor circuit-transformer circuit-transistor-npn circuit-transistor-pnp circuit-triac
      circuit-wattmeter circuit-wire-crossing
    `,
    "科学/電気": `
      battery battery-1 battery-2 battery-3 battery-4 battery-automotive battery-charging
      battery-charging-2 battery-eco battery-exclamation battery-off battery-spark battery-vertical
      battery-vertical-1 battery-vertical-2 battery-vertical-3 battery-vertical-4
      battery-vertical-charging battery-vertical-charging-2 battery-vertical-eco
      battery-vertical-exclamation battery-vertical-off charging-pile outlet plug plug-connected
      plug-connected-x plug-off plug-x power recharging solar-electricity solar-panel solar-panel-2
    `,
    "表現/写真": `
      aperture aperture-off brightness brightness-2 brightness-auto brightness-down brightness-half
      brightness-off brightness-up camera camera-ai camera-bitcoin camera-bolt camera-cancel camera-check
      camera-code camera-cog camera-dollar camera-down camera-exclamation camera-flame camera-heart
      camera-key camera-minus camera-moon camera-off camera-pause camera-pin camera-plus camera-question
      camera-rotate camera-search camera-selfie camera-share camera-spark camera-star camera-up camera-x
      contrast contrast-2 contrast-2-off contrast-off device-3d-camera device-3d-lens device-camera-phone
      device-cctv device-cctv-off device-computer-camera device-computer-camera-2
      device-computer-camera-off exposure exposure-0 exposure-minus-1 exposure-minus-2 exposure-off
      exposure-plus-1 exposure-plus-2 focus focus-2 focus-auto focus-centered hdr live-photo
      live-photo-off macro macro-off panorama-horizontal panorama-horizontal-off panorama-vertical
      panorama-vertical-off photo photo-ai photo-alt photo-bitcoin photo-bolt photo-cancel photo-check
      photo-circle photo-circle-minus photo-circle-plus photo-code photo-cog photo-compare photo-dollar
      photo-down photo-edit photo-exclamation photo-flame photo-heart photo-hexagon photo-key photo-minus
      photo-off photo-pause photo-pentagon photo-pin photo-plus photo-question photo-scan photo-search
      photo-sensor photo-sensor-2 photo-sensor-3 photo-share photo-shield photo-spark photo-square-rounded
      photo-star photo-up photo-video photo-x polaroid reference-image screenshot shadow shadow-off
      tilt-shift tilt-shift-off viewfinder viewfinder-off
    `,
    "表現/制作": `
      ad ad-2 ad-circle ad-circle-off ad-off artboard artboard-off background blend-mode blur blur-off
      bong bong-off boom bounce-left bounce-right box box-margin box-multiple box-multiple-0
      box-multiple-1 box-multiple-2 box-multiple-3 box-multiple-4 box-multiple-5 box-multiple-6
      box-multiple-7 box-multiple-8 box-multiple-9 box-off box-padding cap-projecting cap-rounded
      cap-straight carousel-horizontal carousel-vertical cell components components-off cut edit edit-bulk
      edit-circle edit-circle-off edit-off favicon gizmo inner-shadow-bottom inner-shadow-bottom-left
      inner-shadow-bottom-right inner-shadow-left inner-shadow-right inner-shadow-top
      inner-shadow-top-left inner-shadow-top-right join-bevel join-round join-straight lasso lasso-off
      lasso-polygon magnetic mask mask-off mesh noise-reduction placeholder prong section section-sign
      skew-x skew-y slice sticker sticker-2 sticker-smile template template-off ux-circle vignette
      box-shapes
    `,
    "表現/描画": `
      ballpen ballpen-off brush brush-off bucket bucket-droplet bucket-off color-filter color-picker
      color-picker-off color-swatch color-swatch-off droplet droplet-bolt droplet-cancel droplet-check
      droplet-code droplet-cog droplet-dollar droplet-down droplet-exclamation droplet-flame droplet-half
      droplet-half-2 droplet-heart droplet-key droplet-minus droplet-off droplet-pause droplet-pin
      droplet-plus droplet-question droplet-search droplet-share droplet-spark droplet-star droplet-up
      droplet-x eraser eraser-off gradienter grain highlight highlight-off opacity paint paint-off palette
      palette-off pencil pencil-ai pencil-bolt pencil-cancel pencil-check pencil-code pencil-cog
      pencil-discount pencil-dollar pencil-down pencil-exclamation pencil-flame pencil-heart pencil-key
      pencil-minus pencil-off pencil-pause pencil-pin pencil-plus pencil-question
      pencil-search pencil-share pencil-spark pencil-star pencil-up pencil-x sketching sparkle sparkle-2
      sparkle-highlight sparkles sparkles-2 sparkles-2-off spray stroke-curved stroke-dynamic
      stroke-straight texture wand wand-off
    `,
    "表現/映像": `
      aspect-ratio aspect-ratio-off augmented-reality augmented-reality-2 augmented-reality-off badge-2k
      badge-3d badge-3k badge-4k badge-5k badge-8k badge-ad badge-ad-off badge-ar badge-cc badge-hd
      badge-sd badge-vo badge-vr capture capture-off cast cast-off device-projector device-tv
      device-tv-off device-tv-old keyframe keyframe-align-center keyframe-align-horizontal
      keyframe-align-vertical keyframes movie movie-off player-eject player-pause player-play
      player-record player-skip-back player-skip-forward player-stop player-track-next player-track-prev
      rewind-backward-10 rewind-backward-15 rewind-backward-20 rewind-backward-30 rewind-backward-40
      rewind-backward-5 rewind-backward-50 rewind-backward-60 rewind-forward-10 rewind-forward-15
      rewind-forward-20 rewind-forward-30 rewind-forward-40 rewind-forward-5 rewind-forward-50
      rewind-forward-60 shareplay stereo-glasses subtitles subtitles-ai subtitles-edit subtitles-off uhd
      video video-minus video-off video-plus virtual-space
      video-conference
    `,
    "表現/書式": `
      asterisk asterisk-simple baseline baseline-density-large baseline-density-medium
      baseline-density-small blockquote bold bold-off clear-formatting columns columns-1 columns-2
      columns-3 columns-balanced columns-off columns-unbalanced copy copy-check copy-minus copy-off
      copy-plus copy-x cursor-text duplicate emphasis float-center float-left float-none float-right forms
      h-1 h-2 h-3 h-4 h-5 h-6 heading heading-off indent-decrease indent-increase italic italic-off
      kerning language language-hiragana language-katakana language-off letter-case letter-case-lower
      letter-case-toggle letter-case-upper letter-spacing list list-check list-details list-letters
      list-numbers list-search list-tree markdown markdown-off notdef overline pilcrow pilcrow-left
      pilcrow-right quote quote-off quote-open quotes regex regex-off scribble scribble-off separator
      separator-horizontal separator-vertical signature signature-off slideshow sort-0-9 sort-9-0 sort-a-z
      sort-ascending sort-ascending-2 sort-ascending-letters sort-ascending-numbers sort-ascending-off
      sort-ascending-shapes sort-ascending-small-big sort-descending sort-descending-2
      sort-descending-letters sort-descending-numbers sort-descending-off sort-descending-shapes
      sort-descending-small-big sort-off sort-z-a strikethrough subscript superscript tex text-caption
      text-color text-decrease text-direction-ltr text-direction-rtl text-grammar text-height
      text-increase text-orientation text-outline text-plus text-recognition text-regex-asterisk
      text-regex-end text-regex-plus text-regex-question text-regex-start text-resize text-size
      text-spellcheck text-width text-wrap text-wrap-column text-wrap-disabled typeface typography
      typography-off underline underline-off vocabulary vocabulary-off writing writing-off writing-sign
      writing-sign-off
      list-ai
    `,
    "表現/配置": `
      align-box-bottom-center align-box-bottom-left align-box-bottom-right align-box-center-bottom
      align-box-center-middle align-box-center-stretch align-box-center-top align-box-left-bottom
      align-box-left-middle align-box-left-stretch align-box-left-top align-box-right-bottom
      align-box-right-middle align-box-right-stretch align-box-right-top align-box-top-center
      align-box-top-left align-box-top-right align-center align-center-justified align-left align-left-2
      align-left-justified align-right align-right-2 align-right-justified border-all border-bottom
      border-bottom-plus border-corner-ios border-corner-pill border-corner-rounded border-corner-square
      border-corners border-horizontal border-inner border-left border-left-plus border-none border-outer
      border-radius border-right border-right-plus border-sides border-style border-style-2 border-top
      border-top-plus border-vertical box-align-bottom box-align-bottom-left box-align-bottom-right
      box-align-left box-align-right box-align-top box-align-top-left box-align-top-right box-model
      box-model-2 box-model-2-off box-model-off crop crop-1-1 crop-16-9 crop-3-2 crop-5-4 crop-7-5
      crop-landscape crop-portrait drag-drop drag-drop-2 ease-in ease-in-control-point ease-in-out
      ease-in-out-control-points ease-out ease-out-control-point flip-horizontal flip-vertical frame
      frame-off freeze-column freeze-row freeze-row-column grid-3x3 grid-4x4 grid-dots grid-goldenratio
      grid-pattern grid-scan layers-difference layers-intersect layers-intersect-2 layers-linked
      layers-off layers-selected layers-selected-bottom layers-subtract layers-union line line-dashed
      line-dotted line-height line-scan perspective perspective-off polygon polygon-off radius-bottom-left
      radius-bottom-right radius-top-left radius-top-right resize spacing-horizontal spacing-vertical
      stack stack-2 stack-3 stack-back stack-backward stack-check stack-forward stack-front stack-middle
      stack-minus stack-plus stack-pop stack-push stack-x transform transform-point
      transform-point-bottom-left transform-point-bottom-right transform-point-top-left
      transform-point-top-right vector vector-bezier vector-bezier-2 vector-bezier-arc
      vector-bezier-circle vector-off vector-spline vector-triangle vector-triangle-off
      border-all-open-bottom border-all-open-left border-all-open-right border-all-open-top
      border-all-split-horizontal border-all-split-vertical square-corner-bottom-left
      square-corner-bottom-right square-corner-top-left square-corner-top-right
    `,
    "表現/音楽": `
      album album-off clef clef-staff disc disc-golf disc-off guitar-pick headset headset-off metronome
      microphone microphone-2 microphone-2-off microphone-off music music-bolt music-cancel music-check
      music-code music-cog music-discount music-dollar music-down music-exclamation music-flame
      music-heart music-key music-minus music-off music-pause music-pin music-plus music-question
      music-search music-share music-spark music-star music-up music-x piano pick playlist playlist-add
      playlist-off playlist-x radio radio-off repeat repeat-off repeat-once speakerphone vinyl voice
      voice-2 volume volume-2 volume-3 volume-4 volume-off waveform
      music-ai
    `,
    "表現/音響": `
      device-audio-tape device-speaker device-speaker-off earphone-bluetooth headphones headphones-off
    `,
    "製品/ゲーム機": `
      brand-xbox device-gamepad device-gamepad-2 device-gamepad-3 device-nintendo device-nintendo-off
      playstation-circle playstation-square playstation-triangle playstation-x xbox-a xbox-b xbox-x xbox-y
    `,
    "製品/ブランド": `
      brand-4chan brand-abstract brand-adobe brand-adobe-after-effects brand-adobe-illustrator
      brand-adobe-indesign brand-adobe-photoshop brand-adobe-premiere brand-adobe-xd brand-adonis-js
      brand-airbnb brand-airtable brand-algolia brand-alipay brand-alpine-js brand-amazon brand-amd
      brand-amie brand-amigo brand-among-us brand-android brand-angular brand-ansible brand-ao3
      brand-appgallery brand-apple brand-apple-arcade brand-apple-news brand-apple-podcast brand-appstore
      brand-arc brand-asana brand-astro brand-audible brand-auth0 brand-aws brand-azure brand-backbone
      brand-badoo brand-baidu brand-bandcamp brand-bandlab brand-beats brand-bebo brand-behance
      brand-bilibili brand-binance brand-bing brand-bitbucket brand-blackberry brand-blender brand-blogger
      brand-bluesky brand-booking brand-bootstrap brand-bulma brand-bumble brand-bunpo brand-c-sharp
      brand-cake brand-cakephp brand-campaignmonitor brand-carbon brand-cashapp brand-chrome
      brand-cinema-4d brand-citymapper brand-cloudflare brand-codecov brand-codepen brand-codesandbox
      brand-cohost brand-coinbase brand-comedy-central brand-coreos brand-couchdb brand-couchsurfing
      brand-cpp brand-craft brand-crunchbase brand-css3 brand-ctemplar brand-cucumber brand-cupra
      brand-cypress brand-d3 brand-databricks brand-days-counter brand-dcos brand-debian brand-deezer
      brand-deliveroo brand-deno brand-denodo brand-deviantart brand-digg brand-dingtalk brand-discord
      brand-disney brand-disqus brand-django brand-docker brand-doctrine brand-dolby-digital brand-douban
      brand-dribbble brand-dropbox brand-drops brand-drupal brand-edge brand-elastic brand-electronic-arts
      brand-ember brand-envato brand-etsy brand-evernote brand-facebook brand-feedly brand-figma
      brand-filezilla brand-finder brand-firebase brand-firefox brand-fiverr brand-flickr
      brand-flightradar24 brand-flipboard brand-flutter brand-fortnite brand-foursquare brand-framer
      brand-framer-motion brand-funimation brand-gatsby brand-git brand-github brand-github-copilot
      brand-gitlab brand-gmail brand-golang brand-google brand-google-analytics brand-google-big-query
      brand-google-drive brand-google-fit brand-google-home brand-google-maps brand-google-one
      brand-google-photos brand-google-play brand-google-podcasts brand-grammarly brand-graphql
      brand-gravatar brand-grindr brand-guardian brand-gumroad brand-hackerrank brand-hbo brand-headlessui
      brand-hexo brand-hipchat brand-html5 brand-inertia brand-infakt brand-instagram brand-intercom
      brand-itch brand-javascript brand-jira brand-juejin brand-kakao-talk brand-kbin brand-kick
      brand-kickstarter brand-kotlin brand-laravel brand-lastfm brand-leetcode brand-letterboxd brand-line
      brand-linkedin brand-linktree brand-linqpad brand-livewire brand-loom brand-mailgun brand-mantine
      brand-mastercard brand-mastodon brand-matrix brand-mcdonalds brand-medium brand-meetup
      brand-mercedes brand-messenger brand-meta brand-metabrainz brand-minecraft brand-miniprogram
      brand-misskey brand-mixpanel brand-monday brand-mongodb brand-my-oppo brand-mysql
      brand-national-geographic brand-nem brand-netbeans brand-netease-music brand-netflix brand-nexo
      brand-nextcloud brand-nextjs brand-nodejs brand-nord-vpn brand-notion brand-npm brand-nuxt
      brand-nytimes brand-oauth brand-office brand-ok-ru brand-onedrive brand-onlyfans brand-open-source
      brand-openai brand-openvpn brand-opera brand-pagekit brand-parsinta brand-patreon brand-paypal
      brand-paypay brand-peanut brand-pepsi brand-php brand-picsart brand-pinterest brand-planetscale
      brand-pnpm brand-pocket brand-polymer brand-powershell brand-printables brand-prisma
      brand-producthunt brand-pushbullet brand-pushover brand-python brand-qq brand-radix-ui brand-react
      brand-react-native brand-reason brand-reddit brand-redhat brand-redux brand-revolut brand-rumble
      brand-rust brand-safari brand-samsungpass brand-sass brand-sentry brand-sharik brand-shazam
      brand-shopee brand-signal brand-sketch brand-skype brand-slack brand-snapchat brand-snapseed
      brand-snowflake brand-socket-io brand-solidjs brand-soundcloud brand-spacehey brand-speedtest
      brand-spotify brand-stackoverflow brand-stackshare brand-steam brand-stellar brand-stocktwits
      brand-storj brand-storybook brand-storytel brand-strava brand-stripe brand-sublime-text
      brand-sugarizer brand-supabase brand-superhuman brand-supernova brand-surfshark brand-svelte
      brand-swift brand-symfony brand-tabler brand-tabnine brand-tailwind brand-taobao brand-teams
      brand-ted brand-telegram brand-terraform brand-tesla brand-tether brand-thingiverse brand-threads
      brand-threejs brand-tidal brand-tiktok brand-tinder brand-topbuzz brand-torchain brand-toyota
      brand-trello brand-tripadvisor brand-tumblr brand-twilio brand-twitch brand-twitter brand-typescript
      brand-uber brand-ubuntu brand-unity brand-unsplash brand-upwork brand-valorant brand-vechain
      brand-vercel brand-viber brand-vimeo brand-vinted brand-visa brand-visual-studio brand-vite
      brand-vivaldi brand-vk brand-vlc brand-volkswagen brand-vsco brand-vscode brand-vue brand-walmart
      brand-waze brand-webflow brand-wechat brand-weibo brand-whatsapp brand-wikipedia brand-windows
      brand-windy brand-wish brand-wix brand-wordpress brand-x brand-xamarin brand-xdeep brand-xing
      brand-yahoo brand-yandex brand-yarn brand-yatse brand-ycombinator brand-youtube brand-youtube-kids
      brand-zalando brand-zapier brand-zeit brand-zhihu brand-zoom brand-zulip brand-zwift mickey
      brand-anthropic brand-arch-linux brand-bash brand-claude brand-cohere brand-deepseek brand-fedora
      brand-google-gemini brand-grok brand-hugging-face brand-kali-linux brand-linux-mint brand-linux
      brand-midjourney brand-nginx brand-qwen brand-stability-ai
    `,
    "製品/電子機器": `
      airpods-l airpods-r device-airpods device-airpods-case device-airtag device-imac device-imac-bolt
      device-imac-cancel device-imac-check device-imac-code device-imac-cog device-imac-dollar
      device-imac-down device-imac-exclamation device-imac-flame device-imac-heart device-imac-key
      device-imac-minus device-imac-off device-imac-pause device-imac-pin device-imac-plus
      device-imac-question device-imac-search device-imac-share device-imac-spark device-imac-star
      device-imac-up device-imac-x device-ipad device-ipad-bolt device-ipad-cancel device-ipad-check
      device-ipad-code device-ipad-cog device-ipad-dollar device-ipad-down device-ipad-exclamation
      device-ipad-flame device-ipad-heart device-ipad-horizontal device-ipad-horizontal-bolt
      device-ipad-horizontal-cancel device-ipad-horizontal-check device-ipad-horizontal-code
      device-ipad-horizontal-cog device-ipad-horizontal-dollar device-ipad-horizontal-down
      device-ipad-horizontal-exclamation device-ipad-horizontal-flame device-ipad-horizontal-heart
      device-ipad-horizontal-key device-ipad-horizontal-minus device-ipad-horizontal-off
      device-ipad-horizontal-pause device-ipad-horizontal-pin device-ipad-horizontal-plus
      device-ipad-horizontal-question device-ipad-horizontal-search device-ipad-horizontal-share
      device-ipad-horizontal-spark device-ipad-horizontal-star device-ipad-horizontal-up
      device-ipad-horizontal-x device-ipad-key device-ipad-minus device-ipad-off device-ipad-pause
      device-ipad-pin device-ipad-plus device-ipad-question device-ipad-search device-ipad-share
      device-ipad-spark device-ipad-star device-ipad-up device-ipad-x device-vision-pro
      device-vision-pro-wifi
    `,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = sections;
  else root.IconPickerClassification = sections;
})(typeof window !== "undefined" ? window : this);
