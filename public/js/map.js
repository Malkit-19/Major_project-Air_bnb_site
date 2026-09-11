
    console.log(maptoken);
    mapboxgl.accessToken = maptoken;
    const map = new mapboxgl.Map({
        container: 'map', // container ID
        center: listing.geometry.coordinates, // starting position [lng, lat]. Note that lat must be set between -90 and 90 (change to navi mumbai)
        zoom: 9 // starting zoom
    });

    // Create a default Marker and add it to the map.
        const marker = new mapboxgl.Marker({color: 'red'}) //marker in red
        .setLngLat(listing.geometry.coordinates) //listings.geometry.coordinates
        //popup msg
        .setPopup(new mapboxgl.Popup({offest: 25})
        .setHTML(`<h4>${listing.location}</h4><p>Exact location provided after booking</p>`
        ))
        .addTo(map);