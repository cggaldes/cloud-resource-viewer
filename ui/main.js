// Import the entire D3 library
import * as d3 from 'd3';
import { gcpData } from './gcp-data.js';
import { projectResources } from './project-resources.js';

// Set the dimensions and margins of the diagram
const container = document.getElementById('visualization');
const width = container.clientWidth;
const height = container.clientHeight;
const margin = {top: 20, right: 90, bottom: 30, left: 160};

// Append the svg object to the body of the page
const svg = d3.select("#visualization").append("svg")
    .attr("width", width)
    .attr("height", height);

const g = svg.append("g");

const zoom = d3.zoom()
    .scaleExtent([0.1, 3])
    .on("zoom", (event) => {
        g.attr("transform", event.transform);
    });

svg.call(zoom);
svg.call(zoom.transform, d3.zoomIdentity.translate(margin.left, margin.top));


let i = 0,
    duration = 750,
    root;

// Declares a tree layout and assigns the size
const treemap = d3.tree().size([height, width - margin.left - margin.right]);

// Assigns parent, children, height, depth
root = d3.hierarchy(gcpData, function(d) { return d.children; });
root.x0 = height / 2;
root.y0 = 0;

// Collapse the tree initially
collapse(root);

update(root);

// Collapse the node and all it's children
function collapse(d) {
  if(d.children) {
    d._children = d.children
    d._children.forEach(collapse)
    d.children = null
  }
}

function expand(d) {
    // If the node is a project and its children haven't been loaded yet, load them.
    if (d.data.type === 'project' && !d.children && !d._children) {
        const projectData = projectResources[d.data.id];
        if (projectData && projectData.children) {
            d.children = projectData.children.map(childData => {
                const childHierarchy = d3.hierarchy(childData);
                childHierarchy.parent = d;
                childHierarchy.each(node => {
                    node.depth = node.parent.depth + 1;
                    if (node.data.type === 'category') {
                        node.data.uniqueId = `${d.data.id}/${node.data.name}`;
                    } else if (node.data.type === 'resource') {
                        node.data.uniqueId = `${d.data.id}/${node.parent.data.name}/${node.data.name}`;
                    }
                });
                return childHierarchy;
            });
        }
    }

    // Standard expansion logic
    if (d._children) {
        d.children = d._children;
        d._children = null;
    }

    // Recurse on children
    if (d.children) {
        d.children.forEach(expand);
    }
}

document.addEventListener('DOMContentLoaded', (event) => {
    const expandButton = document.getElementById('expand-all-btn');
    expandButton.addEventListener('click', () => {
        // First, ensure all project data is loaded before expanding.
        root.each(node => {
            if (node.data.type === 'project' && !node.children && !node._children) {
                const projectData = projectResources[node.data.id];
                if (projectData && projectData.children) {
                    node.children = projectData.children.map(childData => {
                        const childHierarchy = d3.hierarchy(childData);
                        childHierarchy.parent = node;
                        childHierarchy.each(n => {
                            n.depth = n.parent.depth + 1;
                            if (n.data.type === 'category') {
                                n.data.uniqueId = `${node.data.id}/${n.data.name}`;
                            } else if (n.data.type === 'resource') {
                                n.data.uniqueId = `${node.data.id}/${n.parent.data.name}/${n.data.name}`;
                            }
                        });
                        return childHierarchy;
                    });
                }
            }
        });
        // Now expand the entire tree
        expand(root);
        update(root);
    });

    const collapseButton = document.getElementById('collapse-all-btn');
    collapseButton.addEventListener('click', () => {
        collapse(root);
        update(root);
    });

    const resetButton = document.getElementById('reset-scale-btn');
    resetButton.addEventListener('click', () => {
        svg.transition().duration(750).call(
            zoom.transform,
            d3.zoomIdentity.translate(margin.left, margin.top)
        );
    });
});


function getIconPath(d) {
    switch(d.data.type) {
        case 'organization':
            return 'img/google-cloud-svgrepo-com.svg';
        case 'folder':
            return d.children ? 'img/folder-svgrepo-com.svg' : 'img/folder-with-files-svgrepo-com.svg';
        case 'project':
            return 'img/google-cloud-logo-svgrepo-com.svg';
        case 'billing':
            return 'img/google-cloud-logo-svgrepo-com.svg';
        case 'category':
            return (d.children || d._children) ? 'img/folder-svgrepo-com.svg' : 'img/folder-with-files-svgrepo-com.svg';
        case 'resource':
            if (d.data.resourceType === 'CLOUD_RUN') {
                return 'img/google-cloud-legacy-icons/cloud_run/cloud_run.svg';
            }
            return 'img/google-cloud-legacy-icons/cloud_storage/cloud_storage.svg';
        default:
            return '';
    }
}

function getNodeUrl(d) {
    const baseUrl = 'https://console.cloud.google.com';
    switch(d.data.type) {
        case 'organization':
            return `${baseUrl}/welcome?organizationId=${d.data.id}`;
        case 'folder':
            return `${baseUrl}/welcome?folder=${d.data.id}`;
        case 'project':
            return `${baseUrl}/home/dashboard?project=${d.data.id}`;
        case 'billing':
            return `${baseUrl}/billing/${d.data.id}`;
        case 'resource':
            if (d.data.resourceType === 'GCS_BUCKET') {
                let parent = d.parent;
                while(parent && parent.data.type !== 'project') {
                    parent = parent.parent;
                }
                if (parent) {
                    const projectId = parent.data.id;
                    return `${baseUrl}/storage/browser/${d.data.name}?project=${projectId}`;
                }
            }
            if (d.data.resourceType === 'CLOUD_RUN') {
                let parent = d.parent;
                while(parent && parent.data.type !== 'project') {
                    parent = parent.parent;
                }
                if (parent) {
                    const projectId = parent.data.id;
                    // Note: Cloud Run URL structure might need region, but this is a good starting point
                    return `${baseUrl}/run/detail/us-central1/${d.data.name}?project=${projectId}`;
                }
            }
            return '#';
        default:
            return '#';
    }
}

// --- FINAL CORRECTED CLICK HANDLER ---
function click(event, d) {
    // Display details of the clicked node
    displayNodeDetails(d);

    if (d.data.type === 'project') {
        // If children are collapsed, expand them
        if (d._children) {
            d.children = d._children;
            d._children = null;
        } 
        // If children are not loaded yet, load them
        else if (!d.children) {
            const projectData = projectResources[d.data.id];
            if (projectData && projectData.children) {
                d.children = projectData.children.map(childData => {
                    const childHierarchy = d3.hierarchy(childData);
                    childHierarchy.parent = d;
                    childHierarchy.each(node => {
                        node.depth = node.parent.depth + 1;
                        // Generate unique ID for linking
                        if (node.data.type === 'category') {
                            node.data.uniqueId = `${d.data.id}/${node.data.name}`;
                        } else if (node.data.type === 'resource') {
                            node.data.uniqueId = `${d.data.id}/${node.parent.data.name}/${node.data.name}`;
                        }
                    });
                    return childHierarchy;
                });
            }
        } 
        // If children are expanded, collapse them
        else {
            d._children = d.children;
            d.children = null;
        }
    } else { // Standard expand/collapse for all other nodes
        if (d.children) {
            d._children = d.children;
            d.children = null;
        } else {
            d.children = d._children;
            d._children = null;
        }
    }
    update(d);
}

function displayNodeDetails(d) {
    const detailsContainer = document.getElementById('node-details');
    
    // Clear previous details
    detailsContainer.innerHTML = '';

    // Create a table
    const table = document.createElement('table');
    table.className = 'table table-bordered';

    // Create table body
    const tbody = document.createElement('tbody');

    // Add Name row
    const nameRow = tbody.insertRow();
    const nameCell1 = nameRow.insertCell();
    nameCell1.innerHTML = '<strong>Name</strong>';
    const nameCell2 = nameRow.insertCell();
    nameCell2.textContent = d.data.name;

    // Add ID row
    const idRow = tbody.insertRow();
    const idCell1 = idRow.insertCell();
    idCell1.innerHTML = '<strong>ID</strong>';
    const idCell2 = idRow.insertCell();
    idCell2.textContent = d.data.id;

    table.appendChild(tbody);
    detailsContainer.appendChild(table);
}


function update(source) {
  const treeData = treemap(root);
  const nodes = treeData.descendants();
  const links = treeData.descendants().slice(1);

  nodes.forEach(d => { d.y = d.depth * 220; });

  const node = g.selectAll('g.node')
      .data(nodes, d => d.id || (d.id = ++i));

  const nodeEnter = node.enter().append('g')
      .attr('class', 'node')
      .attr("transform", `translate(${source.y0},${source.x0})`);

  // Main icon for the node
  nodeEnter.append('image')
      .attr('class', 'main-icon')
      .attr('x', -12).attr('y', -12)
      .attr('width', 24).attr('height', 24)
      .on('click', click);

  // Append a link group and inside it the text
  nodeEnter.append('a')
      .attr('target', '_blank')
    .append('text')
      .attr("dy", ".35em")
      .text(d => d.data.name);

  const nodeUpdate = nodeEnter.merge(node);

  // Transition nodes to their new position.
  nodeUpdate.transition().duration(duration)
    .attr("transform", d => `translate(${d.y},${d.x})`);

  // Update the icon path
  nodeUpdate.select('.main-icon').attr('xlink:href', getIconPath);

  // Update the link and its visibility
  const nodeLink = nodeUpdate.select('a')
      .attr('xlink:href', d => getNodeUrl(d));

  // Update text position based on whether the node has children
  nodeLink.select('text')
      .attr("x", d => d.children || d._children ? -20 : 20)
      .attr("text-anchor", d => d.children || d._children ? "end" : "start");


  // Transition exiting nodes to the parent's new position.
  const nodeExit = node.exit().transition().duration(duration)
      .attr("transform", `translate(${source.y},${source.x})`)
      .remove();

  // --- Links ---
  const link = g.selectAll('path.link')
      .data(links, d => d.id);

  const linkEnter = link.enter().insert('path', "g")
      .attr("class", "link")
      .attr('d', d => {
        const o = {x: source.x0, y: source.y0};
        return diagonal(o, o);
      });

  const linkUpdate = linkEnter.merge(link);

  linkUpdate.transition().duration(duration)
      .attr('d', d => diagonal(d, d.parent));

  link.exit().transition().duration(duration)
      .attr('d', d => {
        const o = {x: source.x, y: source.y};
        return diagonal(o, o);
      })
      .remove();

  // --- Dependency Links ---
  const nodeById = new Map();
  root.each(d => {
      if (d.data.uniqueId) {
          nodeById.set(d.data.uniqueId, d);
      }
  });

  const sourceNodes = nodes.filter(d => d.data.links);
  const dependencyLinks = [];
  sourceNodes.forEach(sourceNode => {
      sourceNode.data.links.forEach(targetId => {
          const targetNode = nodeById.get(targetId);
          if (targetNode) {
              dependencyLinks.push({ source: sourceNode, target: targetNode });
          }
      });
  });

  const depLink = g.selectAll('path.dependency-link')
      .data(dependencyLinks, d => `${d.source.data.uniqueId}-${d.target.data.uniqueId}`);

  depLink.enter().insert('path', 'g')
      .attr('class', 'dependency-link')
      .attr('d', d => {
          const o = {x: d.source.x0, y: d.source.y0};
          return diagonal(o, o);
      })
    .merge(depLink)
    .transition().duration(duration)
      .attr('d', d => diagonal(d.source, d.target));

  depLink.exit().transition().duration(duration)
      .attr('d', d => {
          const o = {x: d.source.x, y: d.source.y};
          return diagonal(o, o);
      })
      .remove();

  // Store the old positions for transition.
  nodes.forEach(d => {
    d.x0 = d.x;
    d.y0 = d.y;
  });

  function diagonal(s, d) {
    return `M ${s.y} ${s.x} C ${(s.y + d.y) / 2} ${s.x}, ${(s.y + d.y) / 2} ${d.x}, ${d.y} ${d.x}`;
  }
}